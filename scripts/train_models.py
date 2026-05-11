#!/usr/bin/env python3
"""
ORION training script — GTX 1650 (4GB VRAM) optimized.
Trains M2 (RoBERTa-base, 5-class) and M3 (DeBERTa-v3, 8-class),
then builds M4 meta-learner ensemble (LR + RF + XGB).

Usage:
    python scripts/train_models.py [--skip-m2] [--skip-m3] [--skip-m4]
"""

import argparse
import os
import pickle
import warnings
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.preprocessing import LabelEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import StratifiedKFold

warnings.filterwarnings("ignore")

ROOT = Path(__file__).parent.parent
DATA = ROOT / "data" / "politifact_scraped.csv"
MODELS_DIR = ROOT / "models"

# 8-class full taxonomy
ALL_CLASSES = ["barely-true", "false", "full-flop", "half-flip", "half-true", "mostly-true", "pants-fire", "true"]

# 5-class mapping for M2 (collapse rare classes)
FIVE_CLASS_MAP = {
    "true": "true",
    "mostly-true": "true",
    "half-true": "half-true",
    "barely-true": "false",
    "false": "false",
    "pants-fire": "pants-fire",
    "full-flop": "false",
    "half-flip": "half-true",
}
FIVE_CLASSES = ["true", "half-true", "false", "pants-fire", "barely-true"]


def load_data():
    if not DATA.exists():
        raise FileNotFoundError(f"Dataset not found at {DATA}. Run: python scripts/scrape.py")
    df = pd.read_csv(DATA).dropna(subset=["claim", "verdict"])
    df = df[df["verdict"].isin(ALL_CLASSES)].reset_index(drop=True)
    print(f"Loaded {len(df)} rows. Verdict distribution:")
    print(df["verdict"].value_counts().to_string())
    return df


def train_m2_roberta(df, skip=False):
    import torch
    from transformers import (
        AutoTokenizer, AutoModelForSequenceClassification,
        TrainingArguments, Trainer
    )
    from torch.utils.data import Dataset as TorchDataset

    m2_dir = MODELS_DIR / "m2_hf_model"
    if skip and m2_dir.exists():
        print("[M2] Skipped — directory exists.")
        return

    print("\n=== Training M2: RoBERTa-base (5-class) ===")
    df_m2 = df.copy()
    df_m2["label_5"] = df_m2["verdict"].map(FIVE_CLASS_MAP)
    le = LabelEncoder()
    df_m2["label_id"] = le.fit_transform(df_m2["label_5"])

    MODEL_NAME = "roberta-base"
    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

    class ClaimDataset(TorchDataset):
        def __init__(self, texts, labels):
            enc = tokenizer(list(texts), truncation=True, padding=True, max_length=128, return_tensors="pt")
            self.input_ids = enc["input_ids"]
            self.attention_mask = enc["attention_mask"]
            self.labels = torch.tensor(list(labels), dtype=torch.long)

        def __len__(self): return len(self.labels)
        def __getitem__(self, i):
            return {"input_ids": self.input_ids[i], "attention_mask": self.attention_mask[i], "labels": self.labels[i]}

    from sklearn.model_selection import train_test_split
    train_df, val_df = train_test_split(df_m2, test_size=0.15, stratify=df_m2["label_id"], random_state=42)

    train_ds = ClaimDataset(train_df["claim"], train_df["label_id"])
    val_ds = ClaimDataset(val_df["claim"], val_df["label_id"])

    model = AutoModelForSequenceClassification.from_pretrained(MODEL_NAME, num_labels=len(le.classes_))

    args = TrainingArguments(
        output_dir=str(m2_dir),
        num_train_epochs=4,
        per_device_train_batch_size=8,
        per_device_eval_batch_size=16,
        warmup_ratio=0.1,
        learning_rate=2e-5,
        fp16=True,
        evaluation_strategy="epoch",
        save_strategy="epoch",
        load_best_model_at_end=True,
        metric_for_best_model="eval_loss",
        logging_steps=20,
        dataloader_num_workers=0,
    )

    trainer = Trainer(model=model, args=args, train_dataset=train_ds, eval_dataset=val_ds)
    trainer.train()

    model.save_pretrained(str(m2_dir))
    tokenizer.save_pretrained(str(m2_dir))
    with open(m2_dir / "label_encoder_m2.pkl", "wb") as f:
        pickle.dump(le, f)

    preds = trainer.predict(val_ds)
    pred_ids = np.argmax(preds.predictions, axis=1)
    acc = accuracy_score(val_df["label_id"], pred_ids)
    print(f"[M2] Val accuracy: {acc:.4f}")
    print(classification_report(val_df["label_id"], pred_ids, target_names=le.classes_))


def train_m3_deberta(df, skip=False):
    import torch
    from transformers import (
        AutoTokenizer, AutoModelForSequenceClassification,
        TrainingArguments, Trainer
    )
    from torch.utils.data import Dataset as TorchDataset

    m3_dir = MODELS_DIR / "m3_advanced" / "best_model"
    if skip and m3_dir.exists():
        print("[M3] Skipped — directory exists.")
        return

    print("\n=== Training M3: DeBERTa-v3-base (8-class) ===")
    le = LabelEncoder()
    le.fit(ALL_CLASSES)
    df_m3 = df.copy()
    df_m3["label_id"] = le.transform(df_m3["verdict"])

    MODEL_NAME = "microsoft/deberta-v3-base"
    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

    class ClaimDataset(TorchDataset):
        def __init__(self, texts, labels):
            enc = tokenizer(list(texts), truncation=True, padding=True, max_length=128, return_tensors="pt")
            self.input_ids = enc["input_ids"]
            self.attention_mask = enc["attention_mask"]
            self.token_type_ids = enc.get("token_type_ids")
            self.labels = torch.tensor(list(labels), dtype=torch.long)

        def __len__(self): return len(self.labels)
        def __getitem__(self, i):
            item = {"input_ids": self.input_ids[i], "attention_mask": self.attention_mask[i], "labels": self.labels[i]}
            if self.token_type_ids is not None:
                item["token_type_ids"] = self.token_type_ids[i]
            return item

    from sklearn.model_selection import train_test_split
    train_df, val_df = train_test_split(df_m3, test_size=0.15, stratify=df_m3["label_id"], random_state=42)

    train_ds = ClaimDataset(train_df["claim"], train_df["label_id"])
    val_ds = ClaimDataset(val_df["claim"], val_df["label_id"])

    model = AutoModelForSequenceClassification.from_pretrained(MODEL_NAME, num_labels=8)
    model.gradient_checkpointing_enable()

    args = TrainingArguments(
        output_dir=str(m3_dir),
        num_train_epochs=5,
        per_device_train_batch_size=2,
        per_device_eval_batch_size=8,
        gradient_accumulation_steps=8,
        warmup_ratio=0.1,
        learning_rate=1e-5,
        fp16=True,
        evaluation_strategy="epoch",
        save_strategy="epoch",
        load_best_model_at_end=True,
        metric_for_best_model="eval_loss",
        logging_steps=20,
        dataloader_num_workers=0,
    )

    trainer = Trainer(model=model, args=args, train_dataset=train_ds, eval_dataset=val_ds)
    trainer.train()

    m3_dir.mkdir(parents=True, exist_ok=True)
    model.save_pretrained(str(m3_dir))
    tokenizer.save_pretrained(str(m3_dir))
    with open(m3_dir / "label_encoder_m3.pkl", "wb") as f:
        pickle.dump(le, f)

    preds = trainer.predict(val_ds)
    pred_ids = np.argmax(preds.predictions, axis=1)
    acc = accuracy_score(val_df["label_id"], pred_ids)
    print(f"[M3] Val accuracy: {acc:.4f}")
    print(classification_report(val_df["label_id"], pred_ids, target_names=le.classes_))


def get_probabilities(df, m2_dir, m3_dir):
    import torch
    from transformers import AutoTokenizer, AutoModelForSequenceClassification
    import pickle

    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"[M4] Extracting probs from M2+M3 on device={device}...")

    # M2 probs
    tok2 = AutoTokenizer.from_pretrained(str(m2_dir))
    mod2 = AutoModelForSequenceClassification.from_pretrained(str(m2_dir)).to(device).eval()
    with open(m2_dir / "label_encoder_m2.pkl", "rb") as f:
        le2 = pickle.load(f)

    probs2 = []
    batch = 16
    texts = df["claim"].tolist()
    for i in range(0, len(texts), batch):
        enc = tok2(texts[i:i+batch], truncation=True, padding=True, max_length=128, return_tensors="pt").to(device)
        with torch.no_grad():
            logits = mod2(**enc).logits
        probs2.append(torch.softmax(logits, dim=-1).cpu().numpy())
    probs2 = np.vstack(probs2)

    # M3 probs
    tok3 = AutoTokenizer.from_pretrained(str(m3_dir))
    mod3 = AutoModelForSequenceClassification.from_pretrained(str(m3_dir)).to(device).eval()

    probs3 = []
    for i in range(0, len(texts), batch):
        enc = tok3(texts[i:i+batch], truncation=True, padding=True, max_length=128, return_tensors="pt").to(device)
        with torch.no_grad():
            logits = mod3(**enc).logits
        probs3.append(torch.softmax(logits, dim=-1).cpu().numpy())
    probs3 = np.vstack(probs3)

    return probs2, probs3, le2


def train_m4(df, skip=False):
    m4_dir = MODELS_DIR
    m2_dir = m4_dir / "m2_hf_model"
    m3_dir = m4_dir / "m3_advanced" / "best_model"

    if skip and (m4_dir / "m4_metalearner_lr.pkl").exists():
        print("[M4] Skipped — meta-learner files exist.")
        return

    if not m2_dir.exists() or not m3_dir.exists():
        print("[M4] ERROR: M2 and M3 must be trained first.")
        return

    print("\n=== Training M4: Stacking Ensemble ===")
    le_full = LabelEncoder()
    le_full.fit(ALL_CLASSES)
    y = le_full.transform(df["verdict"].values)

    probs2, probs3, le2 = get_probabilities(df, m2_dir, m3_dir)
    X_meta = np.hstack([probs2, probs3])

    from sklearn.preprocessing import StandardScaler
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X_meta)

    # Cross-validation
    kf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    lr_scores, rf_scores = [], []

    for fold, (tr, va) in enumerate(kf.split(X_scaled, y)):
        lr = LogisticRegression(max_iter=1000, C=1.0, random_state=42)
        lr.fit(X_scaled[tr], y[tr])
        lr_scores.append(accuracy_score(y[va], lr.predict(X_scaled[va])))

        rf = RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1)
        rf.fit(X_scaled[tr], y[tr])
        rf_scores.append(accuracy_score(y[va], rf.predict(X_scaled[va])))
        print(f"  Fold {fold+1}: LR={lr_scores[-1]:.4f}  RF={rf_scores[-1]:.4f}")

    print(f"[M4] LR CV mean: {np.mean(lr_scores):.4f} ± {np.std(lr_scores):.4f}")
    print(f"[M4] RF CV mean: {np.mean(rf_scores):.4f} ± {np.std(rf_scores):.4f}")

    # Train final models on all data
    lr_final = LogisticRegression(max_iter=1000, C=1.0, random_state=42)
    lr_final.fit(X_scaled, y)

    rf_final = RandomForestClassifier(n_estimators=300, random_state=42, n_jobs=-1)
    rf_final.fit(X_scaled, y)

    try:
        from xgboost import XGBClassifier
        xgb = XGBClassifier(n_estimators=200, max_depth=4, learning_rate=0.05,
                             use_label_encoder=False, eval_metric="mlogloss", random_state=42)
        xgb.fit(X_scaled, y)
        with open(m4_dir / "m4_metalearner_xgb.pkl", "wb") as f:
            pickle.dump(xgb, f)
        print(f"[M4] XGB trained. Val acc: {accuracy_score(y, xgb.predict(X_scaled)):.4f}")
    except ImportError:
        print("[M4] XGBoost not installed — skipping XGB meta-learner.")

    with open(m4_dir / "m4_metalearner_lr.pkl", "wb") as f:
        pickle.dump(lr_final, f)
    with open(m4_dir / "m4_metalearner_rf.pkl", "wb") as f:
        pickle.dump(rf_final, f)
    with open(m4_dir / "m4_scaler.pkl", "wb") as f:
        pickle.dump(scaler, f)
    with open(m4_dir / "m4_label_encoder.pkl", "wb") as f:
        pickle.dump(le_full, f)

    print("[M4] Training complete. Models saved.")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--skip-m2", action="store_true")
    parser.add_argument("--skip-m3", action="store_true")
    parser.add_argument("--skip-m4", action="store_true")
    args = parser.parse_args()

    MODELS_DIR.mkdir(parents=True, exist_ok=True)

    try:
        import torch
        print(f"PyTorch {torch.__version__}, CUDA: {torch.cuda.is_available()}")
        if torch.cuda.is_available():
            print(f"GPU: {torch.cuda.get_device_name(0)}")
    except ImportError:
        print("PyTorch not installed. Install: pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121")
        return

    df = load_data()

    if not args.skip_m2:
        train_m2_roberta(df)

    if not args.skip_m3:
        train_m3_deberta(df)

    if not args.skip_m4:
        train_m4(df)

    print("\n=== All training complete ===")


if __name__ == "__main__":
    main()
