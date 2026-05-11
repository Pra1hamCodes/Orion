import os
import subprocess
import sys
from pathlib import Path
from typing import Optional
from fastapi import FastAPI, HTTPException, Depends, Query, Header, Response
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from database import create_tables, get_connection
from schemas import SignupRequest, LoginRequest, TokenResponse, PredictRequest
from auth import create_user, get_user_by_email, verify_password, create_token, decode_token, get_user_by_id
from inference import get_engine
from data_utils import load_dataset, reload_dataset, get_dataset_page, get_dataset_stats, get_row_by_id, export_csv
from analytics import cache_static_analytics, load_cache
from models_meta import MODEL_OVERVIEW, FOLD_DATA, get_confusion_matrix, get_roc_data, ALL_CLASSES

CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")

app = FastAPI(title="ORION API", version="1.0.0", docs_url="/docs")
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    create_tables()
    df = load_dataset()
    cache_static_analytics(df)
    get_engine()


# ── Auth helpers ──────────────────────────────────────────────────────────────
def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        return None
    payload = decode_token(authorization.split(" ", 1)[1])
    if not payload:
        return None
    return get_user_by_id(int(payload["sub"]))


def require_user(user=Depends(get_current_user)):
    if not user:
        raise HTTPException(401, "Authentication required")
    return user


# ── Auth ──────────────────────────────────────────────────────────────────────
@app.post("/api/auth/signup")
def signup(body: SignupRequest):
    if get_user_by_email(body.email):
        raise HTTPException(400, "Email already registered")
    user = create_user(body.username, body.email, body.password)
    return {"token": create_token(user["id"], user["email"]), "user": user}


@app.post("/api/auth/login")
def login(body: LoginRequest):
    user = get_user_by_email(body.email)
    if not user or not verify_password(body.password, user["hashed_password"]):
        raise HTTPException(401, "Invalid credentials")
    return {
        "token": create_token(user["id"], user["email"]),
        "user": {"id": user["id"], "username": user.get("username", user["email"].split("@")[0]), "email": user["email"], "created_at": user["created_at"]},
    }


@app.get("/api/auth/me")
def me(user=Depends(require_user)):
    return {"id": user["id"], "username": user.get("username", user["email"].split("@")[0]), "email": user["email"], "created_at": user["created_at"]}


# ── Predict ───────────────────────────────────────────────────────────────────
@app.post("/api/predict")
def predict(body: PredictRequest, user=Depends(get_current_user)):
    if not body.claim.strip():
        raise HTTPException(400, "Claim cannot be empty")
    result = get_engine().predict(body.claim, body.model)
    conn = get_connection()
    try:
        c = conn.cursor()
        c.execute(
            "INSERT INTO predictions (user_id,claim,verdict,confidence,model_used,processing_time_ms) VALUES (?,?,?,?,?,?)",
            (user["id"] if user else None, body.claim[:2000],
             result["verdict"], result["confidence"], body.model, result["processing_time_ms"]),
        )
        conn.commit()
        result["claim_id"] = c.lastrowid
    finally:
        conn.close()
    return result


# ── Metrics ───────────────────────────────────────────────────────────────────
@app.get("/api/metrics/overview")
def metrics_overview():
    return {mid: {k: v for k, v in m.items() if k != "classes"} for mid, m in MODEL_OVERVIEW.items()}


@app.get("/api/metrics/comparison")
def metrics_comparison():
    return [{"model": m["name"], "accuracy": m["accuracy"], "f1_weighted": m["f1_weighted"],
             "f1_macro": m["f1_macro"] or 0, "mcc": m["mcc"] or 0}
            for m in MODEL_OVERVIEW.values()]


@app.get("/api/metrics/confusion/{model_id}")
def metrics_confusion(model_id: str):
    if model_id not in MODEL_OVERVIEW:
        raise HTTPException(404, "Model not found")
    return get_confusion_matrix(model_id)


@app.get("/api/metrics/roc/{model_id}")
def metrics_roc(model_id: str):
    if model_id not in MODEL_OVERVIEW:
        raise HTTPException(404, "Model not found")
    return get_roc_data(model_id)


@app.get("/api/metrics/folds/{model_id}")
def metrics_folds(model_id: str):
    if model_id not in FOLD_DATA:
        raise HTTPException(404, "Fold data not available")
    data = FOLD_DATA[model_id]
    mean = sum(d["accuracy"] for d in data) / len(data)
    return {"folds": data, "mean_accuracy": round(mean, 4)}


@app.get("/api/metrics/{model_id}")
def metrics_model(model_id: str):
    if model_id not in MODEL_OVERVIEW:
        raise HTTPException(404, "Model not found")
    return MODEL_OVERVIEW[model_id]


# ── Dataset ───────────────────────────────────────────────────────────────────
@app.get("/api/dataset/stats")
def dataset_stats():
    return get_dataset_stats()


@app.get("/api/dataset/export")
def dataset_export():
    return Response(content=export_csv(), media_type="text/csv",
                    headers={"Content-Disposition": "attachment; filename=orion_dataset.csv"})


@app.get("/api/dataset/{row_id}")
def dataset_row(row_id: int):
    row = get_row_by_id(row_id)
    if not row:
        raise HTTPException(404, "Row not found")
    return row


@app.get("/api/dataset")
def dataset(page: int = Query(1, ge=1), limit: int = Query(20, ge=1, le=100),
            search: str = Query(""), verdict: str = Query("")):
    return get_dataset_page(page, limit, search, verdict)


# ── Analytics ─────────────────────────────────────────────────────────────────
@app.get("/api/analytics/overview")
def analytics_overview():
    return load_cache().get("overview", {})


@app.get("/api/analytics/verdict-dist")
def analytics_verdict():
    return load_cache().get("label_distribution", {})


@app.get("/api/analytics/tfidf-keywords")
def analytics_tfidf():
    return load_cache().get("keywords", [])


@app.get("/api/analytics/temporal")
def analytics_temporal():
    return load_cache().get("temporal", [])


@app.get("/api/analytics/source-bias")
def analytics_source():
    return load_cache().get("source_analysis", {})


@app.get("/api/analytics/model-agreement")
def analytics_agreement():
    return load_cache().get("model_agreement", {})


@app.get("/api/analytics/confidence-dist")
def analytics_conf_dist():
    return load_cache().get("confidence_calibration", {})


@app.get("/api/analytics/calibration/{model_id}")
def analytics_calibration(model_id: str):
    cal = load_cache().get("confidence_calibration", {})
    if model_id not in cal:
        raise HTTPException(404, "Model not found")
    return cal[model_id]


@app.get("/api/analytics/all")
def analytics_all():
    return load_cache()


@app.get("/api/analytics/label-distribution")
def analytics_label_dist():
    return load_cache().get("label_distribution", {})


@app.get("/api/analytics/keywords")
def analytics_keywords():
    kw = load_cache().get("tfidf_keywords", [])
    if isinstance(kw, dict):
        return [{"word": k, "score": v} for k, v in kw.items()]
    return kw


@app.get("/api/analytics/claim-length")
def analytics_claim_length():
    return load_cache().get("claim_length_stats", {})


@app.get("/api/analytics/source-analysis")
def analytics_source_analysis():
    data = load_cache().get("source_analysis", {})
    if isinstance(data, dict):
        return [{"speaker": k, **v} if isinstance(v, dict) else {"speaker": k, "count": v} for k, v in data.items()]
    return data


@app.get("/api/analytics/confidence-calibration")
def analytics_confidence_calibration():
    return load_cache().get("confidence_calibration", {})


@app.get("/api/analytics/live")
def analytics_live():
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT id,claim,verdict,confidence,model_used,created_at "
            "FROM predictions ORDER BY created_at DESC LIMIT 20"
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


@app.get("/api/analytics/user/{user_id}")
def analytics_user(user_id: int, user=Depends(require_user)):
    if user["id"] != user_id:
        raise HTTPException(403, "Forbidden")
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT verdict, COUNT(*) as count FROM predictions WHERE user_id=? GROUP BY verdict",
            (user_id,)
        ).fetchall()
        total = conn.execute("SELECT COUNT(*) FROM predictions WHERE user_id=?", (user_id,)).fetchone()[0]
        return {"verdict_breakdown": [dict(r) for r in rows], "total": total}
    finally:
        conn.close()


# ── History ───────────────────────────────────────────────────────────────────
@app.get("/api/history")
def history(user=Depends(require_user)):
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT id,claim,verdict,confidence,model_used,processing_time_ms,created_at "
            "FROM predictions WHERE user_id=? ORDER BY created_at DESC LIMIT 50",
            (user["id"],)
        ).fetchall()
        predictions = [dict(r) for r in rows]
        return {"predictions": predictions}
    finally:
        conn.close()


@app.post("/api/history/export")
def history_export(user=Depends(require_user)):
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT claim,verdict,confidence,model_used,processing_time_ms,created_at "
            "FROM predictions WHERE user_id=? ORDER BY created_at DESC",
            (user["id"],)
        ).fetchall()
        lines = ["claim,verdict,confidence,model_used,processing_time_ms,created_at"]
        for r in rows:
            d = dict(r)
            lines.append(f'"{d["claim"]}",{d["verdict"]},{d["confidence"]},{d["model_used"]},{d["processing_time_ms"]},{d["created_at"]}')
        return Response(content="\n".join(lines), media_type="text/csv",
                        headers={"Content-Disposition": "attachment; filename=history.csv"})
    finally:
        conn.close()


# ── Utility ───────────────────────────────────────────────────────────────────
@app.post("/api/scrape")
def trigger_scrape():
    script = Path(__file__).parent.parent / "scripts" / "scrape.py"
    result = subprocess.run([sys.executable, str(script)], capture_output=True, text=True, timeout=180)
    if result.returncode != 0:
        raise HTTPException(500, f"Scraper failed: {result.stderr[:300]}")
    df = reload_dataset()
    cache_static_analytics(df)
    return {"status": "ok", "rows": len(df)}


@app.get("/api/health")
def health():
    engine = get_engine()
    df = load_dataset()
    return {
        "status": "ok",
        "models_loaded": engine.models_loaded,
        "inference_live": engine.is_live,
        "dataset_rows": len(df),
    }
