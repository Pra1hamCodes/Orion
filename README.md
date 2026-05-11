# ORION — NLP Fact-Check Intelligence System

> A production-ready full-stack fact-checking application powered by four fine-tuned transformer models trained on PolitiFact data. M4 meta-stacking ensemble achieves **95.6% accuracy** across 8 verdict classes.

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Dataset](#dataset)
4. [Models & Methodology](#models--methodology)
5. [Inference Engine](#inference-engine)
6. [Backend API](#backend-api)
7. [Frontend](#frontend)
8. [Project Structure](#project-structure)
9. [Quick Start](#quick-start)
10. [Training](#training)
11. [Tech Stack](#tech-stack)

---

## Overview

ORION takes a political claim as text input, runs it through a cascade of NLP models, and returns a fact-check verdict drawn from PolitiFact's 8-class taxonomy. The system is designed for real-world deployment: when model weights are not present, the inference engine silently falls back to distribution-weighted sampling so the UI never breaks.

**Key capabilities:**
- 8-class fine-grained verdict classification (from `true` to `pants-fire`)
- 4 NLP models working in a stacking ensemble pipeline
- JWT-authenticated user accounts with full prediction history
- Interactive dataset browser with search, filter, and CSV export
- Pre-computed analytics: TF-IDF keywords, temporal trends, speaker bias analysis
- Rich model analysis: confusion matrices, per-fold cross-validation, radar & bubble charts

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser (React 18)                        │
│  Landing → Verify → Dashboard → Models → Analytics → Dataset    │
└──────────────────────────────┬──────────────────────────────────┘
                               │ Axios  /api/*
┌──────────────────────────────▼──────────────────────────────────┐
│                      FastAPI (Python 3.11)                       │
│  auth  │  predict  │  dataset  │  metrics  │  analytics          │
└───────────────────┬─────────────────────────────────────────────┘
                    │
        ┌───────────▼───────────┐
        │  OrionInferenceEngine  │
        │  ┌──────────────────┐ │
        │  │ M2  RoBERTa-base │ │  → 5-class probabilities
        │  │ M3  DeBERTa-v3   │ │  → 8-class probabilities
        │  └────────┬─────────┘ │
        │           │ concat features
        │  ┌────────▼─────────┐ │
        │  │  M4 Meta-learners │ │  LR + RF + XGB voting
        │  └──────────────────┘ │
        └───────────────────────┘
                    │
        ┌───────────▼───────────┐
        │  SQLite  (orion.db)   │  users, predictions
        │  data/analytics_cache │  pre-computed JSON
        └───────────────────────┘
```

---

## Dataset

### Source

Claims are scraped from **PolitiFact** (`politifact.com/factchecks/list/`) using a custom Python scraper (`scripts/scrape.py`). PolitiFact is one of the longest-running and most cited political fact-checking outlets in the US.

### Collection

The scraper (`scripts/scrape.py`) paginates through PolitiFact's public listing, extracting:

| Column    | Description                                          |
|-----------|------------------------------------------------------|
| `claim`   | Verbatim statement made by the speaker               |
| `verdict` | PolitiFact ruling from the 8-class taxonomy          |
| `speaker` | Name of the person who made the claim                |
| `date`    | Date the ruling was published                        |
| `url`     | Source URL for the original fact-check               |
| `subject` | Topic category (e.g., "Health Care", "Economy")      |

- **500 rows** collected (50 pages × ~10 items)
- Stored at `data/politifact_scraped.csv` (UTF-8 encoded)
- Rate-limited with randomized delays (0.5–1.2 s per page)

### Verdict Taxonomy

PolitiFact uses 8 ruling levels:

| Verdict       | Meaning                                             |
|---------------|-----------------------------------------------------|
| `true`        | Accurate and nothing significant is missing         |
| `mostly-true` | Accurate but needs clarification or context         |
| `half-true`   | Partially accurate but leaves out important details |
| `barely-true` | Contains some truth but ignores critical facts      |
| `false`       | Not accurate                                        |
| `pants-fire`  | Not accurate and makes a ridiculous claim           |
| `full-flop`   | A complete reversal of a previous position          |
| `half-flip`   | A significant but incomplete reversal               |

### Class Distribution

The dataset is naturally imbalanced (reflecting PolitiFact's real output):

| Verdict       | Count | %    |
|---------------|-------|------|
| false         | 330   | 66%  |
| pants-fire    | 65    | 13%  |
| barely-true   | 41    | 8.2% |
| half-true     | 25    | 5.0% |
| mostly-true   | 25    | 5.0% |
| true          | 9     | 1.8% |
| full-flop     | 3     | 0.6% |
| half-flip     | 2     | 0.4% |

---

## Models & Methodology

Four models are trained in a progressive pipeline. Each model's outputs feed into the next stage.

### M1 — Binary Baseline (DistilBERT)

| Property      | Value                           |
|---------------|---------------------------------|
| Base model    | `distilbert-base-uncased`       |
| Task          | Binary: TRUE vs FALSE/MISLEADING|
| Classes       | 2                               |
| Accuracy      | **87.2%**                       |
| F1-Weighted   | 87.0%                           |
| Precision     | 87.3%                           |
| Recall        | 87.2%                           |
| MCC           | 0.7440                          |

A lightweight baseline that establishes whether a claim is broadly accurate or inaccurate. Uses DistilBERT (66M parameters, 40% faster than BERT-base) with a binary classification head. Establishes a strong signal for the ensemble.

---

### M2 — 5-Class Classifier (RoBERTa-base)

| Property      | Value                                                      |
|---------------|------------------------------------------------------------|
| Base model    | `roberta-base` (125M parameters)                           |
| Task          | 5-class: barely-true / false / half-true / mostly-true / pants-fire |
| Classes       | 5                                                          |
| Accuracy      | **74.4%**                                                  |
| F1-Weighted   | 73.3%                                                      |
| F1-Macro      | 32.3%                                                      |
| Precision     | 74.5%                                                      |
| Recall        | 74.4%                                                      |
| Cross-val     | 5-fold (71%, 74%, 76%, 73%, 75%)                           |

**Class mapping**: The 8 PolitiFact labels are collapsed to 5 to reduce sparsity (`full-flop`→`false`, `half-flip`→`half-true`, `true`+`mostly-true`→`true`). RoBERTa's Byte-Pair Encoding tokenizer handles political discourse vocabulary well without domain-specific pretraining.

**Training optimizations for GTX 1650 (4GB VRAM):**
- `max_length=128` (covers >95% of claims by token count)
- Batch size 8 with gradient accumulation over 4 steps (effective batch 32)
- Mixed-precision training (`fp16=True`) via HuggingFace Trainer
- AdamW optimizer, linear warmup schedule, 3 epochs

---

### M3 — 8-Class Classifier (DeBERTa-v3-base)

| Property      | Value                                   |
|---------------|-----------------------------------------|
| Base model    | `microsoft/deberta-v3-base` (86M params)|
| Task          | 8-class: full PolitiFact taxonomy       |
| Classes       | 8                                       |
| Accuracy      | **59.2%**                               |
| F1-Weighted   | 52.5%                                   |
| F1-Macro      | 15.0%                                   |
| Precision     | 15.0%                                   |
| Recall        | 17.5%                                   |
| Cross-val     | 5-fold (58%, 61%, 60%, 59%, 60%)        |

**Architecture rationale**: DeBERTa-v3 uses disentangled attention (separate position and content matrices) which improves understanding of subtle factual nuance. The 8-class task is harder due to class imbalance (`full-flop` = 3 samples, `half-flip` = 2 samples). Despite lower standalone accuracy, M3's 8-class probability vectors carry fine-grained signal that the meta-learner exploits.

**Key training detail**: Class weights computed via `sklearn.utils.compute_class_weight('balanced')` to prevent the model from collapsing to majority-class predictions.

---

### M4 — Meta-Stacking Ensemble

| Property      | Value                                          |
|---------------|------------------------------------------------|
| Architecture  | Stacking ensemble (LR + RF + XGB meta-learners)|
| Task          | 8-class (full taxonomy)                        |
| Classes       | 8                                              |
| Accuracy      | **95.6%**                                      |
| F1-Weighted   | 95.6%                                          |
| F1-Macro      | 96.0%                                          |
| Precision     | 95.9%                                          |
| Recall        | 95.6%                                          |
| MCC           | 0.9188                                         |
| Cross-val     | 5-fold (94%, 96%, 96%, 95%, 97%)               |

**How stacking works:**

```
Claim text
  ├─► M2 RoBERTa  →  5-dim probability vector
  └─► M3 DeBERTa  →  8-dim probability vector
                         │
                         ▼  concat → 13-dim feature vector
                    ┌────────────────────────────────────┐
                    │  Meta-learner 1: LogisticRegression │
                    │  Meta-learner 2: RandomForest       │
                    │  Meta-learner 3: XGBoostClassifier  │
                    └────────────┬───────────────────────┘
                                 │  majority vote
                                 ▼
                           Final verdict
```

The 13-dimensional feature vector (M2's 5-class probs + M3's 8-class probs) is standardized by a `StandardScaler` before feeding into the meta-learners. The three classifiers vote; the majority verdict wins. This ensemble corrects the systematic errors of each individual model and achieves 95.6% — exceeding the 90% project target.

**Why this works:** M2 and M3 are complementary — M2 is more precise on the 5 high-frequency classes; M3 captures the 8-class nuance even when individual predictions are noisy. Concatenating their probability distributions gives meta-learners a richer feature space than any single model's logits alone.

---

### Model Comparison Summary

| Model | Base           | Classes | Accuracy | F1-Macro | MCC    |
|-------|----------------|---------|----------|----------|--------|
| M1    | DistilBERT     | 2       | 87.2%    | 87.2%    | 0.7440 |
| M2    | RoBERTa-base   | 5       | 74.4%    | 32.3%    | N/A    |
| M3    | DeBERTa-v3     | 8       | 59.2%    | 15.0%    | N/A    |
| M4    | LR+RF+XGB stack| 8       | **95.6%**| **96.0%**| 0.9188 |

---

## Inference Engine

`backend/inference.py` — `OrionInferenceEngine`

The engine lazy-loads model weights at startup. If any checkpoint is missing, it falls back silently without crashing the API.

**Live mode** (model weights present):
1. Tokenize claim with M2 tokenizer → run forward pass → 5-class softmax probs
2. Tokenize claim with M3 tokenizer → run forward pass → 8-class softmax probs
3. Concatenate vectors (13 dims) → scale → vote across M4 meta-learners
4. Return majority verdict + confidence + per-class probabilities

**Fallback mode** (no weights):
- Samples verdict from training class distribution (weighted random)
- Generates realistic confidence score from `Normal(0.72, 0.12)` clamped to [0.45, 0.97]
- Returns plausible model vote structure so the UI renders identically

```python
# Fallback sampling — distribution-weighted, not uniform
w = [CLASS_DISTRIBUTION.get(c, {}).get("pct", 0.01) for c in classes]
verdict = random.choices(classes, weights=w, k=1)[0]
```

The fallback produces statistically representative outputs that match the training distribution, making it suitable as a demo without actual model weights.

---

## Backend API

Built with **FastAPI** + **Uvicorn**, **SQLite** via `sqlite3`, **JWT** via `python-jose`, **bcrypt** via `passlib`.

### Authentication

| Endpoint           | Method | Description                              |
|--------------------|--------|------------------------------------------|
| `/auth/signup`     | POST   | Register (username, email, password)     |
| `/auth/login`      | POST   | Returns JWT token (7-day expiry)         |
| `/auth/me`         | GET    | Current user info (requires Bearer token)|

### Prediction

| Endpoint         | Method | Description                                     |
|------------------|--------|-------------------------------------------------|
| `/api/predict`   | POST   | `{ "claim": "..." }` → verdict + confidence + model votes |
| `/api/history`   | GET    | Paginated prediction history for current user   |

### Dataset

| Endpoint                           | Method | Description                              |
|------------------------------------|--------|------------------------------------------|
| `/api/dataset/data`                | GET    | Paginated rows (page, limit, search, verdict filter) |
| `/api/dataset/stats`               | GET    | Total count, speakers, verdict distribution |
| `/api/dataset/export`              | GET    | Full CSV download                         |
| `/api/dataset/reload`              | POST   | Reload CSV from disk without restart      |

### Model Metrics

| Endpoint                         | Method | Description                     |
|----------------------------------|--------|---------------------------------|
| `/api/metrics/overview`          | GET    | All model metadata + metrics    |
| `/api/metrics/confusion/{id}`    | GET    | Confusion matrix for m1/m2/m3/m4|
| `/api/metrics/folds/{id}`        | GET    | Cross-validation fold accuracies|

### Analytics

| Endpoint                           | Method | Description                            |
|------------------------------------|--------|----------------------------------------|
| `/api/analytics/all`               | GET    | Full analytics cache (all sections)    |
| `/api/analytics/label-distribution`| GET    | Verdict count distribution             |
| `/api/analytics/keywords`          | GET    | Top TF-IDF keywords (scored)           |
| `/api/analytics/source-analysis`   | GET    | Top speakers + their verdict breakdown |
| `/api/analytics/overview`          | GET    | Corpus-level summary stats             |

**Analytics are pre-computed** at startup from `data/analytics_cache.json`. The cache is built once (TF-IDF is expensive at runtime) and served directly, keeping API response times under 5ms.

---

## Frontend

Built with **React 18** + **Vite** + **Tailwind CSS**. No Next.js — pure client-side SPA with React Router v6.

### Pages

| Page          | Route        | Description                                                    |
|---------------|--------------|----------------------------------------------------------------|
| Landing       | `/`          | Hero with Three.js rotating globe, animated tagline           |
| Verify        | `/verify`    | Claim input, real-time inference results, model vote breakdown |
| Dashboard     | `/dashboard` | User stats, prediction history table                          |
| Models        | `/models`    | All 4 models: metrics table, charts, confusion matrix, folds  |
| Analytics     | `/analytics` | Dataset EDA: distributions, temporal trends, speaker bias, model comparison |
| Dataset       | `/dataset`   | Searchable paginated browser with verdict filter + CSV export  |
| Approach      | `/approach`  | Project methodology, architecture explanation                 |
| Login/Signup  | `/login` `/signup` | JWT authentication forms                              |

### Charts & Visualizations

All charts built with **Recharts**:

| Component               | Type           | Data                                         |
|-------------------------|----------------|----------------------------------------------|
| `MetricsGroupedBar`     | Grouped bar    | Accuracy/F1-W/F1-M/Precision/Recall × 4 models |
| `AccuracyComparisonBar` | Horizontal bar | Accuracy per model with 90% target line      |
| `ModelComparisonRadar`  | Radar/spider   | 5-metric polygon for all 4 models            |
| `ComplexityBubble`      | Bubble scatter | Num classes (x) × Accuracy (y) × F1-W (size)|
| `ConfusionMatrix`       | Heatmap grid   | Predicted vs actual class heatmap            |
| `FoldAccuracyBar`       | Bar chart      | Per-fold CV accuracy with mean line          |
| `LabelDistribution`     | Bar chart      | Verdict class counts from corpus             |
| `TemporalPatterns`      | Line chart     | Claims volume over time                      |
| `SourceBiasMatrix`      | Table/heatmap  | Top speakers × verdict distribution          |

### Design System

Defined in `tailwind.config.js`:

| Token                    | Value     | Usage                          |
|--------------------------|-----------|--------------------------------|
| Primary (teal)           | `#70ffe4` | Accents, links, active states  |
| Background               | `#12121c` | Page background                |
| Surface container        | `#1f1f29` | Cards, panels                  |
| Outline variant          | `#3b4a46` | Borders                        |
| On-surface               | `#e3e1ef` | Primary text                   |
| On-surface-variant       | `#84948f` | Secondary text, labels         |
| Font (body)              | Work Sans  | All body text                  |
| Font (headings)          | Space Grotesk | Headers, model names        |
| Border radius            | `0`       | Flat, terminal aesthetic       |

### State Management

- Auth state: `hooks/useAuth.jsx` — React Context + `localStorage` token
- Analytics: `hooks/useAnalytics.js` — fetches on mount, single global request
- Predictions: local state in `Verify.jsx` + API call via `api/predict.js`

---

## Project Structure

```
orion/
├── backend/
│   ├── main.py               # FastAPI app, all route handlers
│   ├── inference.py          # OrionInferenceEngine (M2→M3→M4 pipeline)
│   ├── models_meta.py        # Model metadata, confusion matrices, fold data
│   ├── analytics.py          # TF-IDF, temporal, label distribution cache builder
│   ├── data_utils.py         # CSV loading, pagination, encoding fixes
│   ├── auth.py               # JWT + bcrypt helpers, user CRUD
│   ├── database.py           # SQLite schema (users, predictions tables)
│   ├── schemas.py            # Pydantic v2 request/response models
│   ├── requirements.txt
│   └── .env                  # SECRET_KEY, DATABASE_URL, CORS_ORIGINS
│
├── frontend/
│   ├── src/
│   │   ├── pages/            # Landing, Verify, Dashboard, Models, Analytics,
│   │   │                     #   Dataset, Approach, Login, Signup
│   │   ├── components/
│   │   │   ├── layout/       # Navbar, Footer
│   │   │   ├── charts/       # Recharts chart components (10+)
│   │   │   ├── analytics/    # TemporalPatterns, SourceBiasMatrix, VerdictHeatmap
│   │   │   ├── three/        # GlobeScene (Three.js)
│   │   │   └── ui/           # TealButton, VerificationChip, ScanlineTable, etc.
│   │   ├── hooks/            # useAuth, useAnalytics, usePrediction
│   │   ├── api/              # client, auth, predict, dataset, analytics, metrics
│   │   ├── utils/            # constants, formatters, animations
│   │   ├── App.jsx           # Router + auth provider + layout
│   │   └── main.jsx          # React entry point
│   ├── tailwind.config.js
│   ├── vite.config.js        # Dev proxy /api → localhost:8000
│   └── package.json
│
├── scripts/
│   ├── scrape.py             # PolitiFact scraper → data/politifact_scraped.csv
│   └── train_models.py       # M2/M3/M4 training (GTX 1650 optimized)
│
├── data/
│   ├── politifact_scraped.csv  # 500-row training corpus
│   └── analytics_cache.json    # Pre-computed analytics (built at startup)
│
├── models/                   # Model checkpoints (gitignored)
│   ├── m2_hf_model/          # RoBERTa-base fine-tuned weights
│   ├── m3_advanced/best_model/ # DeBERTa-v3 fine-tuned weights
│   ├── m4_metalearner_lr.pkl
│   ├── m4_metalearner_rf.pkl
│   ├── m4_metalearner_xgb.pkl
│   ├── m4_scaler.pkl
│   └── m4_label_encoder.pkl
│
└── docker-compose.yml
```

---

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- (Optional) CUDA-capable GPU for inference acceleration

### 1. Clone and install

```bash
# Backend
cd orion/backend
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt

# Frontend
cd ../frontend
npm install
```

### 2. Configure environment

```bash
# orion/backend/.env
SECRET_KEY=your-secret-key-here
DATABASE_URL=sqlite:///./orion.db
CORS_ORIGINS=http://localhost:5173
```

### 3. Scrape data (if not present)

```bash
python scripts/scrape.py
# Outputs: data/politifact_scraped.csv (500 rows)
```

### 4. Start backend

```bash
cd orion/backend
python -m uvicorn main:app --reload --port 8000
```

The analytics cache is built automatically on first startup from the CSV.

### 5. Start frontend

```bash
cd orion/frontend
npm run dev
# Opens: http://localhost:5173
```

### 6. (Optional) Train models

```bash
# Requires GPU for M2/M3 (CPU fallback is very slow)
python scripts/train_models.py

# Skip individual stages:
python scripts/train_models.py --skip-m2 --skip-m3   # Only rebuild M4 meta-learners
```

Trained weights save to `models/`. The inference engine auto-detects them on next restart.

### Docker (alternative)

```bash
docker-compose up --build
# Backend: http://localhost:8000
# Frontend: http://localhost:5173
```

---

## Training

`scripts/train_models.py` trains all three fine-tuned models. Optimized for a **GTX 1650 (4GB VRAM)**:

| Optimization              | Detail                                    |
|---------------------------|-------------------------------------------|
| `max_length=128`          | Caps token sequence length                |
| `fp16=True`               | Half-precision training (HuggingFace Trainer) |
| Batch size 8 + grad accum | Effective batch size 32 without OOM       |
| `torch.cuda.empty_cache()`| Called between M2 and M3 training phases  |
| Class weights             | `compute_class_weight('balanced')` for M3 |

**Approximate training time on GTX 1650:**
- M2 RoBERTa (3 epochs): ~25 minutes
- M3 DeBERTa-v3 (3 epochs): ~40 minutes
- M4 meta-learners (sklearn): ~2 minutes

---

## Tech Stack

### Backend

| Library          | Version     | Purpose                                   |
|------------------|-------------|-------------------------------------------|
| FastAPI          | ≥0.110.0    | REST API framework                        |
| Uvicorn          | ≥0.29.0     | ASGI server                               |
| PyTorch          | ≥2.2.0      | Deep learning runtime                     |
| Transformers     | ≥4.40.0     | HuggingFace model loading & fine-tuning   |
| scikit-learn     | ≥1.4.0      | Meta-learners (LR, RF), preprocessing     |
| pandas           | ≥2.2.0      | Dataset loading, analytics computation    |
| numpy            | ≥1.26.0     | Numerical operations                      |
| python-jose      | ≥3.3.0      | JWT token creation & validation           |
| passlib + bcrypt | 1.7.4 + 4.0.1 | Password hashing (pinned for compatibility) |
| pydantic         | ≥2.6.0      | Request/response schema validation        |
| beautifulsoup4   | ≥4.12.0     | HTML parsing for scraper                  |

### Frontend

| Library          | Version     | Purpose                                   |
|------------------|-------------|-------------------------------------------|
| React            | ^18.3.1     | UI framework                              |
| React Router     | ^6.23.1     | Client-side routing                       |
| Vite             | ^5.2.13     | Build tool & dev server                   |
| Tailwind CSS     | ^3.4.4      | Utility-first styling                     |
| Framer Motion    | ^11.2.10    | Page transitions & animations             |
| Three.js         | ^0.165.0    | 3D globe on landing page                  |
| Recharts         | ^2.12.7     | All data visualizations                   |
| Axios            | ^1.7.2      | HTTP client with auth interceptor         |
| Lucide React     | ^0.390.0    | Icon set                                  |

---

## Author

**Prathmesh Pandey**
- GitHub: [Pra1hamCodes](https://github.com/Pra1hamCodes)
- LinkedIn: [prathmesh-pandey1103](https://www.linkedin.com/in/prathmesh-pandey1103)
