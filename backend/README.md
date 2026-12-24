# AROGYA — Stage 2 FastAPI Backend

Research and educational FastAPI backend serving the verified Stage 1 **WDBC `StackingClassifier`** and on-demand **`shap.KernelExplainer`** explanations.

> **Disclaimer:** Research and educational prototype only. Outputs are statistical model estimates trained on the UCI WDBC tabular dataset (FNA cell-nucleus measurements) and do **NOT** constitute a medical diagnosis, diagnostic certainty, or clinical recommendation. Not intended for mammography images. Consult a qualified healthcare professional.

---

## Files

| File | Purpose |
| --- | --- |
| `requirements.txt` | Stage 2 API & test dependencies (pins `scikit-learn==1.10.0`). |
| `schemas.py` | Strict Pydantic v2 schemas for all 30 ordered WDBC features, validation, range warnings, prediction, and SHAP responses. |
| `main.py` | FastAPI app with startup SHA-256 & feature-order verification, CORS (`localhost:3000` / `127.0.0.1:3000`), and endpoints. |
| `test_api.py` | Pytest suite covering health, metadata, CORS, 11-sample holdout parity (incl. FN `73` & `99`), strict input rejection, range warnings, SHAP additivity, and startup checksum enforcement. |

Stage 1 files in `backend/artifacts/` remain the untouched source of truth.

---

## Windows PowerShell Setup (inside existing `.venv`)

```powershell
cd C:\Users\ASUS\Documents\BreastcancerDetection
.\.venv\Scripts\Activate.ps1

# 1. Confirm Python 3.13.17 & scikit-learn 1.10.0
python --version
python -c "import sklearn; print(sklearn.__version__)"

# 2. Install Stage 2 dependencies
python -m pip install -r backend/requirements.txt

# 3. Run the automated test suite
pytest backend/test_api.py -v

# 4. Start the local server
uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

---

## Endpoints

- `GET /api/health` — startup verification status, versions, feature count/hash, threshold, disclaimer.
- `GET /api/model/metadata` — full Stage 1 `model_metadata.json`.
- `POST /api/predict` — prediction probabilities, class (`0=Benign`, `1=Malignant` at `0.5` threshold), confidence, soft `X_train` min-max range warnings, disclaimer (**no SHAP computed**).
- `POST /api/explain` — same prediction fields plus genuine on-demand `shap.KernelExplainer` attributions (target class `1=Malignant`, `base_value`, `additivity_error`, all 30 sorted contributions, `top_features`).

### Input Validation Policy

- **Hard reject (`HTTP 422`):** missing feature, extra/unexpected field, `NaN`, `Infinity`, `-Infinity`, boolean, string, `null`, negative value (`< 0`).
- **Soft warning (`HTTP 200` + `warnings`):** value outside observed `X_train` min-max bounds.

### CORS Policy

Only `http://localhost:3000` and `http://127.0.0.1:3000` are allowed.
