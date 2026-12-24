# AROGYA — Stage 1: Reproducible Model Export

This folder currently contains **Stage 1 only** (no FastAPI server or frontend changes yet).

## Why run this in your local Windows `.venv`?
The notebook `01_dataset_collection.ipynb` was executed on **Python 3.13.17** with **scikit-learn 1.10.0** (required for `LogisticRegression(alpha=1.0, ...)` and exact `joblib` parity). Run the export script inside that same `.venv` so the serialized model matches the notebook environment.

## Windows PowerShell commands

From the project root (with your Breast Cancer `.venv` activated):

```powershell
# 1. Confirm Python & scikit-learn versions
python --version
python -c "import sklearn; print(sklearn.__version__)"

# 2. Ensure export dependencies are installed (scikit-learn must be 1.10.0)
pip install -r backend/requirements-export.txt

# 3. Record exact installed package versions for reproducibility
pip freeze > backend/environment.lock.txt

# 4. Run reproducible export & read-only holdout parity check
python backend/export_model.py
```

## Expected outputs in `backend/artifacts/`

| File | Purpose |
| :--- | :--- |
| `stacking_model.joblib` | Fitted `StackingClassifier` with embedded `StandardScaler` pipelines (fitted strictly on `X_train`, `y_train`, `n=455`). No separate preprocessor file is needed. |
| `shap_background.joblib` | Exact 30-row background DataFrame from `shap.sample(X_train, 30, random_state=42)` for Stage 2's on-demand `POST /api/explain`. |
| `model_metadata.json` | Exact 30 ordered feature names + SHA-256 hash, class map (`0=Benign`, `1=Malignant`), `0.5` threshold, **training-only** `X_train` min/max/mean/std bounds (for soft range warnings), validation policy, versions, artifact SHA-256 checksums, and disclaimer. |
| `parity_report.json` | Read-only holdout test parity verification (`[[72, 0], [2, 40]]`, ROC-AUC `0.9964`, Brier `0.01516`, sample-level checks including false negatives `99` and `73`, plus reload-from-disk exactness checks). |
| `test_samples.json` | The 11 key anonymized holdout samples (10 rows from `exec=49` + false negative `73`) for Stage 2 automated parity tests only. |

## Important notes
- Nothing is fitted, scaled, tuned, or thresholded on `X_test`.
- Do **not** commit/push large artifacts or lock files to GitHub unless intended.
- Once `parity_report.json` shows `"overall_passed": true`, share the output (or any errors/discrepancies) before approving **Stage 2**.
