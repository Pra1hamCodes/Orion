import math
import pandas as pd
from pathlib import Path
from typing import Optional

DATA_DIR = Path(__file__).parent.parent / "data"
CSV_PATH = DATA_DIR / "politifact_scraped.csv"

_df_cache: Optional[pd.DataFrame] = None


def _fix_encoding(s: str) -> str:
    try:
        return s.encode("latin-1").decode("utf-8")
    except Exception:
        return s


def load_dataset() -> pd.DataFrame:
    global _df_cache
    if _df_cache is None:
        if not CSV_PATH.exists():
            _df_cache = pd.DataFrame(columns=["claim", "verdict", "speaker", "date", "url", "subject"])
        else:
            df = pd.read_csv(CSV_PATH, encoding="utf-8").fillna("").reset_index(drop=True)
            for col in ["claim", "speaker", "subject"]:
                if col in df.columns:
                    df[col] = df[col].apply(_fix_encoding)
            _df_cache = df
    return _df_cache


def reload_dataset() -> pd.DataFrame:
    global _df_cache
    _df_cache = None
    return load_dataset()


def get_dataset_page(page: int = 1, limit: int = 20, search: str = "", verdict: str = "") -> dict:
    df = load_dataset().copy()
    if search:
        df = df[df["claim"].str.contains(search, case=False, na=False)]
    if verdict:
        df = df[df["verdict"] == verdict]
    total = len(df)
    start = (page - 1) * limit
    rows = df.iloc[start:start + limit].copy()
    rows["id"] = rows.index + 1
    return {
        "items": rows.to_dict("records"),
        "total": total,
        "page": page,
        "limit": limit,
        "pages": math.ceil(total / limit) if total > 0 else 1,
    }


def get_dataset_stats() -> dict:
    df = load_dataset()
    if df.empty:
        return {"total": 0, "verdicts": {}, "speakers": 0, "date_range": "N/A"}
    return {
        "total": len(df),
        "verdicts": df["verdict"].value_counts().to_dict(),
        "speakers": int(df["speaker"].nunique()),
        "date_range": f"{df['date'].min()} - {df['date'].max()}",
    }


def get_row_by_id(row_id: int) -> Optional[dict]:
    df = load_dataset()
    idx = row_id - 1
    if idx < 0 or idx >= len(df):
        return None
    row = df.iloc[idx].to_dict()
    row["id"] = row_id
    return row


def export_csv() -> str:
    return CSV_PATH.read_text(encoding="utf-8") if CSV_PATH.exists() else "claim,verdict,speaker,date,url,subject\n"
