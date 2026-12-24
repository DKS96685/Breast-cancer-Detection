"""Stage 1 — Reproducible Model Export for AROGYA (WDBC Stacking Classifier).

Reproduces the exact training procedure from `01_dataset_collection_83343d6a.ipynb`:
  - Dataset: UCI Wisconsin Diagnostic Breast Cancer (id=17)
  - Exact 30 feature names & column order (`radius1` ... `fractal_dimension3`)
  - Class mapping: {"B": 0, "M": 1}  (0 = Benign, 1 = Malignant)
  - Stratified 80/20 split (`test_size=0.2, random_state=42, stratify=y`)
  - Embedded `StandardScaler()` inside each base estimator `Pipeline`
  - Primary model: `StackingClassifier` with LR, SVM (RBF, probability=False), RF,
    final_estimator `LogisticRegression(alpha=1.0, solver='lbfgs', max_iter=5000)`,
    `cv=5`, `n_jobs=1`
  - Default prediction threshold: 0.5 on `predict_proba[:, 1]`
  - SHAP background: `shap.sample(X_train, 30, random_state=42)`

Data leakage rules enforced strictly:
  - Model is fitted ONLY on `X_train`, `y_train`.
  - Feature min/max/mean/std bounds (for Stage 2 soft out-of-range warnings) are
    computed ONLY from `X_train`.
  - SHAP background is sampled ONLY from `X_train`.
  - `X_test`, `y_test` are used strictly read-only for parity verification against
    the notebook's saved holdout outputs (including false negatives 99 and 73).

Usage (from workspace root, inside your Windows Python 3.13.17 / sklearn 1.10.0 .venv):
    python backend/export_model.py
"""

from __future__ import annotations

import argparse
import hashlib
import json
import platform
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

EXPECTED_PYTHON_PREFIX = "3.13"
EXPECTED_SKLEARN_VERSION = "1.10.0"

EXPECTED_FEATURE_NAMES: list[str] = [
    "radius1",
    "texture1",
    "perimeter1",
    "area1",
    "smoothness1",
    "compactness1",
    "concavity1",
    "concave_points1",
    "symmetry1",
    "fractal_dimension1",
    "radius2",
    "texture2",
    "perimeter2",
    "area2",
    "smoothness2",
    "compactness2",
    "concavity2",
    "concave_points2",
    "symmetry2",
    "fractal_dimension2",
    "radius3",
    "texture3",
    "perimeter3",
    "area3",
    "smoothness3",
    "compactness3",
    "concavity3",
    "concave_points3",
    "symmetry3",
    "fractal_dimension3",
]

CLASS_MAPPING = {"B": 0, "M": 1}
ID_TO_LABEL = {0: "Benign", 1: "Malignant"}
PREDICTION_THRESHOLD = 0.5
TEST_SIZE = 0.2
RANDOM_STATE = 42
SHAP_BACKGROUND_SIZE = 30
DATASET_ID = 17

# Verified directly from 01_dataset_collection_83343d6a.ipynb outputs
# (exec=30, 31, 49, 53, 57, 72)
NOTEBOOK_REFERENCE_METRICS: dict[str, Any] = {
    "train_shape": [455, 30],
    "test_shape": [114, 30],
    "train_class_counts": {"0": 285, "1": 170},
    "test_class_counts": {"0": 72, "1": 42},
    "confusion_matrix": [[72, 0], [2, 40]],
    "accuracy": 0.9825,
    "precision": 1.0,
    "recall_sensitivity": 0.9524,
    "specificity": 1.0,
    "f1": 0.9756,
    "roc_auc": 0.9964,
    "brier_score": 0.01516,
    "confidence_mean": 0.972030,
    "confidence_min": 0.564850,
    "confidence_median": 0.997978,
    "confidence_max": 0.999999,
    "false_negative_indices": [99, 73],
}

# Verified sample-level probabilities from notebook exec=49 and exec=53/72
NOTEBOOK_SAMPLE_CHECKS: list[dict[str, Any]] = [
    {"index": 120, "actual": 0, "predicted": 0, "p_benign": 0.999541, "p_malignant": 0.000459, "note": "exec=49 row 1"},
    {"index": 250, "actual": 1, "predicted": 1, "p_benign": 0.000002, "p_malignant": 0.999998, "note": "exec=49 row 2"},
    {"index": 375, "actual": 0, "predicted": 0, "p_benign": 0.968932, "p_malignant": 0.031068, "note": "exec=49 row 3"},
    {"index": 99, "actual": 1, "predicted": 0, "p_benign": 0.564850, "p_malignant": 0.435150, "note": "FALSE NEGATIVE #1 (exec=49/53/72)"},
    {"index": 455, "actual": 0, "predicted": 0, "p_benign": 0.778990, "p_malignant": 0.221010, "note": "exec=49 row 5"},
    {"index": 318, "actual": 0, "predicted": 0, "p_benign": 0.995076, "p_malignant": 0.004924, "note": "exec=49 row 6"},
    {"index": 39, "actual": 1, "predicted": 1, "p_benign": 0.110263, "p_malignant": 0.889737, "note": "exec=49 row 7"},
    {"index": 371, "actual": 0, "predicted": 0, "p_benign": 0.998553, "p_malignant": 0.001447, "note": "exec=49 row 8"},
    {"index": 98, "actual": 0, "predicted": 0, "p_benign": 0.999349, "p_malignant": 0.000651, "note": "exec=49 row 9"},
    {"index": 502, "actual": 0, "predicted": 0, "p_benign": 0.992050, "p_malignant": 0.007950, "note": "exec=49 row 10"},
    {"index": 73, "actual": 1, "predicted": 0, "p_benign": 0.964149, "p_malignant": 0.035851, "note": "FALSE NEGATIVE #2 (exec=53/72)"},
]

# Verified CV & diagnostic context from notebook (stored as read-only reference metadata)
NOTEBOOK_CV_REFERENCE: dict[str, Any] = {
    "cv_scheme": "StratifiedKFold(n_splits=5, shuffle=True, random_state=42)",
    "train_only_n": 455,
    "std_note": "exec=29 uses numpy std(ddof=0); exec=62 reports sample std(ddof=1).",
    "stacking_exec29_ddof0": {
        "accuracy_mean": 0.9780,
        "accuracy_std": 0.0120,
        "precision_mean": 0.9826,
        "precision_std": 0.0226,
        "recall_mean": 0.9588,
        "recall_std": 0.0300,
        "f1_mean": 0.9701,
        "f1_std": 0.0167,
        "roc_auc_mean": 0.9957,
        "roc_auc_std": 0.0055,
    },
    "stacking_exec62_ddof1": {
        "accuracy_mean": 0.978022,
        "accuracy_std": 0.013459,
        "precision_mean": 0.982639,
        "precision_std": 0.025278,
        "recall_mean": 0.958824,
        "recall_std": 0.033535,
        "f1_mean": 0.970134,
        "f1_std": 0.018663,
        "roc_auc_mean": 0.995666,
        "roc_auc_std": 0.006123,
    },
    "rf_gridsearch_note": (
        "Random Forest GridSearchCV cell (exec=26) is pending in the uploaded notebook "
        "after a prior KeyboardInterrupt; RF hyperparameters match Sections 8-10 verbatim."
    ),
    "brier_baseline_prevalence": 0.23269,
}


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def feature_order_sha256(feature_names: list[str]) -> str:
    payload = json.dumps(feature_names, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(payload).hexdigest()


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Export the AROGYA WDBC Stacking Classifier and verify notebook parity."
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=Path(__file__).resolve().parent / "artifacts",
        help="Directory where Stage 1 artifacts will be saved (default: backend/artifacts).",
    )
    parser.add_argument(
        "--allow-sklearn-mismatch",
        action="store_true",
        help=(
            f"Allow running on a scikit-learn version other than {EXPECTED_SKLEARN_VERSION}. "
            "Not recommended because LogisticRegression(alpha=...) requires sklearn 1.10+ "
            "and joblib artifacts are version-sensitive."
        ),
    )
    parser.add_argument(
        "--prob-tolerance",
        type=float,
        default=1e-4,
        help="Tolerance for per-sample probability parity checks vs notebook printed 6-decimal values.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()

    # Import ML dependencies with clear errors if missing
    try:
        import joblib
        import numpy as np
        import pandas as pd
        import scipy
        import shap
        import sklearn
        from sklearn.ensemble import RandomForestClassifier, StackingClassifier
        from sklearn.linear_model import LogisticRegression
        from sklearn.metrics import (
            accuracy_score,
            brier_score_loss,
            confusion_matrix,
            f1_score,
            precision_score,
            recall_score,
            roc_auc_score,
        )
        from sklearn.model_selection import train_test_split
        from sklearn.pipeline import Pipeline
        from sklearn.preprocessing import StandardScaler
        from sklearn.svm import SVC
        from ucimlrepo import fetch_ucirepo
    except ImportError as exc:
        print(
            f"[ERROR] Missing required dependency: {exc.name}\n"
            "Activate your Windows .venv and install dependencies from "
            "backend/requirements-export.txt before running this script.",
            file=sys.stderr,
        )
        return 1

    py_ver = platform.python_version()
    sklearn_ver = sklearn.__version__
    print("=== AROGYA Stage 1: Reproducible Model Export ===")
    print(f"Python:       {py_ver} (expected {EXPECTED_PYTHON_PREFIX}.x)")
    print(f"scikit-learn: {sklearn_ver} (expected {EXPECTED_SKLEARN_VERSION})")
    print(f"numpy:        {np.__version__}")
    print(f"pandas:       {pd.__version__}")
    print(f"scipy:        {scipy.__version__}")
    print(f"joblib:       {joblib.__version__}")
    print(f"shap:         {shap.__version__}")

    if not py_ver.startswith(EXPECTED_PYTHON_PREFIX):
        print(
            f"[WARNING] Python {py_ver} differs from notebook Python 3.13.17. "
            "Minor joblib/random-state differences should be checked in parity_report.json."
        )

    if sklearn_ver != EXPECTED_SKLEARN_VERSION and not args.allow_sklearn_mismatch:
        print(
            f"[ERROR] scikit-learn {sklearn_ver} does not match notebook version "
            f"{EXPECTED_SKLEARN_VERSION}. Install scikit-learn=={EXPECTED_SKLEARN_VERSION} "
            "or pass --allow-sklearn-mismatch to override.",
            file=sys.stderr,
        )
        return 1

    # 1. Load UCI WDBC dataset (id=17) exactly as in notebook IDX 5 (exec=2)
    print("\n[1/7] Fetching UCI WDBC dataset (id=17)...")
    breast_cancer = fetch_ucirepo(id=DATASET_ID)
    X_raw = breast_cancer.data.features
    y_raw = breast_cancer.data.targets
    df = pd.concat([X_raw, y_raw], axis=1)

    if "Diagnosis" not in df.columns:
        raise ValueError("Expected 'Diagnosis' target column in UCI WDBC dataset.")

    actual_features = list(df.drop(columns=["Diagnosis"]).columns)
    if actual_features != EXPECTED_FEATURE_NAMES:
        raise ValueError(
            "Feature name/order mismatch against verified notebook list.\n"
            f"Expected: {EXPECTED_FEATURE_NAMES}\n"
            f"Actual:   {actual_features}"
        )

    if df.shape != (569, 31):
        raise ValueError(f"Unexpected dataset shape: {df.shape} (expected (569, 31)).")
    if int(df.isna().sum().sum()) != 0:
        raise ValueError("Unexpected missing values found in WDBC dataset.")
    if int(df.duplicated().sum()) != 0:
        raise ValueError("Unexpected duplicate rows found in WDBC dataset.")

    X = df.drop(columns=["Diagnosis"]).copy()
    y = df["Diagnosis"].map(CLASS_MAPPING)
    if int(y.isna().sum()) != 0:
        raise ValueError("Unexpected diagnosis labels outside {'B', 'M'}.")
    y = y.astype(int)

    # 2. Exact stratified 80/20 split (notebook IDX 19, exec=14)
    print("[2/7] Performing stratified 80/20 train/test split (random_state=42)...")
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=TEST_SIZE,
        random_state=RANDOM_STATE,
        stratify=y,
    )

    if list(X_train.shape) != NOTEBOOK_REFERENCE_METRICS["train_shape"]:
        raise ValueError(f"Unexpected X_train shape: {X_train.shape}")
    if list(X_test.shape) != NOTEBOOK_REFERENCE_METRICS["test_shape"]:
        raise ValueError(f"Unexpected X_test shape: {X_test.shape}")

    train_counts = {str(k): int(v) for k, v in y_train.value_counts().sort_index().items()}
    test_counts = {str(k): int(v) for k, v in y_test.value_counts().sort_index().items()}
    if train_counts != NOTEBOOK_REFERENCE_METRICS["train_class_counts"]:
        raise ValueError(f"Train class distribution mismatch: {train_counts}")
    if test_counts != NOTEBOOK_REFERENCE_METRICS["test_class_counts"]:
        raise ValueError(f"Test class distribution mismatch: {test_counts}")

    print(f"  X_train: {X_train.shape} | class counts: {train_counts}")
    print(f"  X_test:  {X_test.shape} | class counts: {test_counts} (read-only parity check)")

    # 3. Compute training-only feature bounds (ZERO test-set leakage)
    print("[3/7] Computing training-only feature statistics (X_train only)...")
    training_feature_stats: dict[str, dict[str, float]] = {}
    for col in EXPECTED_FEATURE_NAMES:
        series = X_train[col]
        training_feature_stats[col] = {
            "min": float(series.min()),
            "max": float(series.max()),
            "mean": float(series.mean()),
            "std": float(series.std(ddof=1)),
        }

    # 4. Build and fit the exact Stacking Classifier on X_train, y_train ONLY
    #    (notebook IDX 37 exec=27 & IDX 40 exec=29)
    print("[4/7] Fitting exact StackingClassifier on X_train, y_train ONLY...")
    lr_pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("model", LogisticRegression(
            alpha=1.0,
            solver="lbfgs",
            max_iter=5000,
        )),
    ])
    svm_pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("model", SVC(
            C=10,
            gamma=0.01,
            kernel="rbf",
        )),
    ])
    rf_pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("model", RandomForestClassifier(
            n_estimators=200,
            max_depth=10,
            max_features="log2",
            min_samples_leaf=1,
            min_samples_split=2,
            random_state=RANDOM_STATE,
        )),
    ])

    stacking_model = StackingClassifier(
        estimators=[
            ("lr", lr_pipeline),
            ("svm", svm_pipeline),
            ("rf", rf_pipeline),
        ],
        final_estimator=LogisticRegression(
            alpha=1.0,
            solver="lbfgs",
            max_iter=5000,
        ),
        cv=5,
        n_jobs=1,
    )

    stacking_model.fit(X_train, y_train)

    if list(stacking_model.classes_) != [0, 1]:
        raise ValueError(f"Unexpected stacking_model.classes_: {stacking_model.classes_}")

    # 5. Sample SHAP background strictly from X_train (notebook IDX 50/53)
    print("[5/7] Sampling SHAP background strictly from X_train (n=30, random_state=42)...")
    shap_background = shap.sample(X_train, SHAP_BACKGROUND_SIZE, random_state=RANDOM_STATE)
    if not isinstance(shap_background, pd.DataFrame):
        shap_background = pd.DataFrame(shap_background, columns=EXPECTED_FEATURE_NAMES)
    if list(shap_background.columns) != EXPECTED_FEATURE_NAMES:
        raise ValueError("SHAP background column order does not match expected 30 features.")
    if shap_background.shape != (SHAP_BACKGROUND_SIZE, 30):
        raise ValueError(f"Unexpected SHAP background shape: {shap_background.shape}")

    # 6. Read-only holdout parity check on X_test (nothing fitted or tuned here)
    print("[6/7] Running read-only holdout parity checks against notebook outputs...")
    test_proba = stacking_model.predict_proba(X_test)
    p_benign = test_proba[:, 0]
    p_malignant = test_proba[:, 1]
    test_pred = stacking_model.predict(X_test)
    threshold_pred = (p_malignant >= PREDICTION_THRESHOLD).astype(int)
    threshold_matches_predict = bool(np.array_equal(test_pred, threshold_pred))

    cm = confusion_matrix(y_test, test_pred, labels=[0, 1])
    tn, fp, fn, tp = (int(v) for v in cm.ravel())
    accuracy = float(accuracy_score(y_test, test_pred))
    precision = float(precision_score(y_test, test_pred))
    sensitivity = float(recall_score(y_test, test_pred))
    specificity = float(tn / (tn + fp))
    f1 = float(f1_score(y_test, test_pred))
    roc_auc = float(roc_auc_score(y_test, p_malignant))
    brier = float(brier_score_loss(y_test, p_malignant))
    confidence = np.maximum(p_benign, p_malignant)

    fn_indices = sorted(int(idx) for idx in y_test.index[(y_test == 1) & (test_pred == 0)])
    fp_indices = sorted(int(idx) for idx in y_test.index[(y_test == 0) & (test_pred == 1)])

    # Check per-sample parity (10 printed exec=49 rows + false negative idx 73)
    sample_parity_results: list[dict[str, Any]] = []
    all_samples_passed = True
    tol = args.prob_tolerance

    proba_df = pd.DataFrame(
        {
            "actual": y_test.to_numpy(),
            "predicted": test_pred,
            "p_benign": p_benign,
            "p_malignant": p_malignant,
        },
        index=y_test.index,
    )

    for expected_row in NOTEBOOK_SAMPLE_CHECKS:
        idx = expected_row["index"]
        if idx not in proba_df.index:
            all_samples_passed = False
            sample_parity_results.append({
                "index": idx,
                "note": expected_row["note"],
                "passed": False,
                "error": "Sample index not found in X_test split.",
            })
            continue

        row = proba_df.loc[idx]
        diff_b = abs(float(row["p_benign"]) - expected_row["p_benign"])
        diff_m = abs(float(row["p_malignant"]) - expected_row["p_malignant"])
        passed = (
            int(row["actual"]) == expected_row["actual"]
            and int(row["predicted"]) == expected_row["predicted"]
            and diff_b <= tol
            and diff_m <= tol
        )
        if not passed:
            all_samples_passed = False

        sample_parity_results.append({
            "index": idx,
            "note": expected_row["note"],
            "actual": int(row["actual"]),
            "predicted": int(row["predicted"]),
            "expected_predicted": expected_row["predicted"],
            "p_benign": round(float(row["p_benign"]), 6),
            "expected_p_benign": expected_row["p_benign"],
            "abs_diff_benign": round(diff_b, 8),
            "p_malignant": round(float(row["p_malignant"]), 6),
            "expected_p_malignant": expected_row["p_malignant"],
            "abs_diff_malignant": round(diff_m, 8),
            "passed": passed,
        })

    aggregate_checks = {
        "threshold_0_5_matches_predict": threshold_matches_predict,
        "confusion_matrix_exact": cm.tolist() == NOTEBOOK_REFERENCE_METRICS["confusion_matrix"],
        "false_negative_indices_exact": sorted(fn_indices) == sorted(NOTEBOOK_REFERENCE_METRICS["false_negative_indices"]),
        "accuracy_rounded_4dp": round(accuracy, 4) == NOTEBOOK_REFERENCE_METRICS["accuracy"],
        "precision_rounded_4dp": round(precision, 4) == NOTEBOOK_REFERENCE_METRICS["precision"],
        "recall_sensitivity_rounded_4dp": round(sensitivity, 4) == NOTEBOOK_REFERENCE_METRICS["recall_sensitivity"],
        "specificity_rounded_4dp": round(specificity, 4) == NOTEBOOK_REFERENCE_METRICS["specificity"],
        "f1_rounded_4dp": round(f1, 4) == NOTEBOOK_REFERENCE_METRICS["f1"],
        "roc_auc_rounded_4dp": round(roc_auc, 4) == NOTEBOOK_REFERENCE_METRICS["roc_auc"],
        "brier_rounded_5dp": round(brier, 5) == NOTEBOOK_REFERENCE_METRICS["brier_score"],
        "confidence_mean_6dp": abs(float(confidence.mean()) - NOTEBOOK_REFERENCE_METRICS["confidence_mean"]) <= tol,
        "confidence_min_6dp": abs(float(confidence.min()) - NOTEBOOK_REFERENCE_METRICS["confidence_min"]) <= tol,
        "confidence_median_6dp": abs(float(np.median(confidence)) - NOTEBOOK_REFERENCE_METRICS["confidence_median"]) <= tol,
        "confidence_max_6dp": abs(float(confidence.max()) - NOTEBOOK_REFERENCE_METRICS["confidence_max"]) <= tol,
    }

    # 7. Save artifacts and run immediate reload-from-disk bit-exact verification
    out_dir: Path = args.output_dir.resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    model_path = out_dir / "stacking_model.joblib"
    shap_bg_path = out_dir / "shap_background.joblib"
    metadata_path = out_dir / "model_metadata.json"
    test_samples_path = out_dir / "test_samples.json"
    parity_report_path = out_dir / "parity_report.json"

    print(f"[7/7] Saving artifacts to {out_dir} ...")
    joblib.dump(stacking_model, model_path)
    joblib.dump(shap_background, shap_bg_path)

    # Reload immediately to verify serialized artifacts reproduce identical outputs
    reloaded_model = joblib.load(model_path)
    reloaded_shap_bg = joblib.load(shap_bg_path)
    reloaded_proba = reloaded_model.predict_proba(X_test)
    reloaded_pred = reloaded_model.predict(X_test)

    reload_pred_exact = bool(np.array_equal(test_pred, reloaded_pred))
    reload_proba_exact = bool(np.allclose(test_proba, reloaded_proba, rtol=0.0, atol=1e-12))
    reload_shap_bg_exact = bool(
        isinstance(reloaded_shap_bg, pd.DataFrame)
        and list(reloaded_shap_bg.columns) == EXPECTED_FEATURE_NAMES
        and np.allclose(
            shap_background.to_numpy(dtype=float),
            reloaded_shap_bg.to_numpy(dtype=float),
            rtol=0.0,
            atol=1e-12,
        )
    )

    overall_passed = (
        all(aggregate_checks.values())
        and all_samples_passed
        and reload_pred_exact
        and reload_proba_exact
        and reload_shap_bg_exact
    )

    # Save anonymized holdout reference samples for Stage 2 pytest parity tests ONLY
    test_samples_payload = []
    for expected_row in NOTEBOOK_SAMPLE_CHECKS:
        idx = expected_row["index"]
        if idx in X_test.index:
            features_dict = {col: float(X_test.loc[idx, col]) for col in EXPECTED_FEATURE_NAMES}
            test_samples_payload.append({
                "wdbc_index": idx,
                "note": expected_row["note"],
                "actual_class": int(y_test.loc[idx]),
                "actual_label": ID_TO_LABEL[int(y_test.loc[idx])],
                "expected_predicted_class": int(proba_df.loc[idx, "predicted"]),
                "expected_p_benign": float(proba_df.loc[idx, "p_benign"]),
                "expected_p_malignant": float(proba_df.loc[idx, "p_malignant"]),
                "features": features_dict,
            })

    test_samples_path.write_text(
        json.dumps(
            {
                "warning": "Holdout test rows for read-only parity testing only. Do NOT train or tune on these samples.",
                "feature_order": EXPECTED_FEATURE_NAMES,
                "samples": test_samples_payload,
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    parity_report = {
        "exported_at_utc": datetime.now(timezone.utc).isoformat(),
        "overall_passed": overall_passed,
        "prob_tolerance": tol,
        "runtime_versions": {
            "python": py_ver,
            "scikit_learn": sklearn_ver,
            "numpy": np.__version__,
            "pandas": pd.__version__,
            "scipy": scipy.__version__,
            "joblib": joblib.__version__,
            "shap": shap.__version__,
        },
        "holdout_metrics": {
            "n_test": int(len(y_test)),
            "confusion_matrix": cm.tolist(),
            "tn": tn,
            "fp": fp,
            "fn": fn,
            "tp": tp,
            "false_negative_indices": fn_indices,
            "false_positive_indices": fp_indices,
            "accuracy": accuracy,
            "accuracy_rounded_4dp": round(accuracy, 4),
            "precision": precision,
            "precision_rounded_4dp": round(precision, 4),
            "recall_sensitivity": sensitivity,
            "recall_sensitivity_rounded_4dp": round(sensitivity, 4),
            "specificity": specificity,
            "specificity_rounded_4dp": round(specificity, 4),
            "f1": f1,
            "f1_rounded_4dp": round(f1, 4),
            "roc_auc": roc_auc,
            "roc_auc_rounded_4dp": round(roc_auc, 4),
            "brier_score": brier,
            "brier_score_rounded_5dp": round(brier, 5),
            "confidence_mean": float(confidence.mean()),
            "confidence_min": float(confidence.min()),
            "confidence_median": float(np.median(confidence)),
            "confidence_max": float(confidence.max()),
        },
        "notebook_reference_metrics": NOTEBOOK_REFERENCE_METRICS,
        "aggregate_checks": aggregate_checks,
        "sample_parity_checks": sample_parity_results,
        "reload_verification": {
            "reload_pred_exact": reload_pred_exact,
            "reload_proba_exact_atol_1e12": reload_proba_exact,
            "reload_shap_background_exact_atol_1e12": reload_shap_bg_exact,
        },
    }
    parity_report_path.write_text(json.dumps(parity_report, indent=2), encoding="utf-8")

    metadata = {
        "schema_version": "1.0.0",
        "exported_at_utc": parity_report["exported_at_utc"],
        "project": "AROGYA — Breast Cancer Intelligence & Research Platform",
        "model_name": "Stacking Classifier",
        "model_type": "sklearn.ensemble.StackingClassifier",
        "source_notebook": "01_dataset_collection.ipynb",
        "dataset": {
            "name": "Wisconsin Diagnostic Breast Cancer (WDBC)",
            "source": "UCI Machine Learning Repository",
            "ucimlrepo_id": DATASET_ID,
            "total_rows": 569,
            "train_rows": int(len(X_train)),
            "test_rows": int(len(X_test)),
            "split": {
                "method": "train_test_split",
                "test_size": TEST_SIZE,
                "random_state": RANDOM_STATE,
                "stratify": True,
            },
            "train_class_counts": train_counts,
            "test_class_counts": test_counts,
        },
        "class_mapping": {
            "source_to_int": CLASS_MAPPING,
            "int_to_label": {str(k): v for k, v in ID_TO_LABEL.items()},
            "classes_order": [int(c) for c in stacking_model.classes_],
        },
        "prediction_threshold": PREDICTION_THRESHOLD,
        "preprocessing": {
            "embedded_in_pipeline": True,
            "separate_preprocessor_artifact": False,
            "description": (
                "Each base estimator (lr, svm, rf) embeds its own StandardScaler() "
                "inside a scikit-learn Pipeline fitted on raw X_train DataFrame."
            ),
            "requires_dataframe_with_exact_column_names": True,
            "outliers_removed_or_clipped": False,
        },
        "architecture": {
            "estimators": [
                {
                    "name": "lr",
                    "pipeline": [
                        "StandardScaler()",
                        "LogisticRegression(alpha=1.0, solver='lbfgs', max_iter=5000)",
                    ],
                },
                {
                    "name": "svm",
                    "pipeline": [
                        "StandardScaler()",
                        "SVC(C=10, gamma=0.01, kernel='rbf')",
                    ],
                    "note": "probability=False (uses decision_function internally inside StackingClassifier).",
                },
                {
                    "name": "rf",
                    "pipeline": [
                        "StandardScaler()",
                        "RandomForestClassifier(n_estimators=200, max_depth=10, max_features='log2', min_samples_leaf=1, min_samples_split=2, random_state=42)",
                    ],
                },
            ],
            "final_estimator": "LogisticRegression(alpha=1.0, solver='lbfgs', max_iter=5000)",
            "stacking_cv": 5,
            "n_jobs": 1,
        },
        "feature_names": EXPECTED_FEATURE_NAMES,
        "feature_count": len(EXPECTED_FEATURE_NAMES),
        "feature_order_sha256": feature_order_sha256(EXPECTED_FEATURE_NAMES),
        "feature_suffix_meaning": {
            "1": "mean",
            "2": "standard error",
            "3": "worst",
        },
        "validation_policy": {
            "hard_reject_http_422": [
                "missing feature",
                "NaN",
                "positive or negative infinity",
                "negative value (< 0)",
                "non-numeric value",
            ],
            "soft_warning_only": "value outside observed WDBC X_train min-max range (prediction is still returned)",
        },
        "training_feature_stats_source": "X_train only (n=455, no test-set leakage)",
        "training_feature_stats": training_feature_stats,
        "shap_background": {
            "artifact": "shap_background.joblib",
            "method": "shap.sample(X_train, 30, random_state=42)",
            "source_split": "X_train only",
            "row_count": SHAP_BACKGROUND_SIZE,
            "feature_count": len(EXPECTED_FEATURE_NAMES),
            "target_class_index": 1,
            "note": (
                "SHAP is computed strictly on demand (separate /api/explain endpoint in Stage 2) "
                "using the real Stacking model and a DataFrame-preserving wrapper around predict_proba."
            ),
        },
        "runtime_versions": parity_report["runtime_versions"],
        "notebook_cv_reference": NOTEBOOK_CV_REFERENCE,
        "holdout_parity_summary": {
            "overall_passed": overall_passed,
            "confusion_matrix": cm.tolist(),
            "accuracy_rounded_4dp": round(accuracy, 4),
            "precision_rounded_4dp": round(precision, 4),
            "recall_sensitivity_rounded_4dp": round(sensitivity, 4),
            "specificity_rounded_4dp": round(specificity, 4),
            "f1_rounded_4dp": round(f1, 4),
            "roc_auc_rounded_4dp": round(roc_auc, 4),
            "brier_score_rounded_5dp": round(brier, 5),
            "false_negative_indices": fn_indices,
        },
        "artifacts": {
            "stacking_model.joblib": {
                "size_bytes": model_path.stat().st_size,
                "sha256": sha256_file(model_path),
            },
            "shap_background.joblib": {
                "size_bytes": shap_bg_path.stat().st_size,
                "sha256": sha256_file(shap_bg_path),
            },
            "test_samples.json": {
                "size_bytes": test_samples_path.stat().st_size,
                "sha256": sha256_file(test_samples_path),
            },
            "parity_report.json": {
                "size_bytes": parity_report_path.stat().st_size,
                "sha256": sha256_file(parity_report_path),
            },
        },
        "disclaimer": (
            "Research and educational prototype only. Outputs are statistical model estimates "
            "trained on the UCI WDBC tabular dataset (FNA cell-nucleus measurements) and do NOT "
            "constitute a medical diagnosis, diagnostic certainty, or clinical recommendation. "
            "Not intended for mammography images. Consult a qualified healthcare professional."
        ),
    }
    metadata_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")

    # Summary output
    print("\n=== Holdout Parity Summary (Read-Only X_test, n=114) ===")
    print(f"Confusion Matrix: {cm.tolist()} (expected [[72, 0], [2, 40]])")
    print(f"Accuracy:    {accuracy:.6f} (rounded: {round(accuracy, 4)})")
    print(f"Precision:   {precision:.6f} (rounded: {round(precision, 4)})")
    print(f"Sensitivity: {sensitivity:.6f} (rounded: {round(sensitivity, 4)})")
    print(f"Specificity: {specificity:.6f} (rounded: {round(specificity, 4)})")
    print(f"F1 Score:    {f1:.6f} (rounded: {round(f1, 4)})")
    print(f"ROC-AUC:     {roc_auc:.6f} (rounded: {round(roc_auc, 4)})")
    print(f"Brier Score: {brier:.6f} (rounded: {round(brier, 5)})")
    print(f"False Negatives: {fn_indices} (expected [73, 99])")
    print(f"Reload exactness: pred={reload_pred_exact}, proba={reload_proba_exact}, shap_bg={reload_shap_bg_exact}")

    print("\nKey False-Negative Parity:")
    for item in sample_parity_results:
        if item["index"] in (99, 73):
            print(
                f"  idx={item['index']}: pred={item['predicted']} "
                f"P(B)={item['p_benign']:.6f} (exp {item['expected_p_benign']:.6f}) "
                f"P(M)={item['p_malignant']:.6f} (exp {item['expected_p_malignant']:.6f}) "
                f"pass={item['passed']}"
            )

    print("\n=== Stage 1 Artifacts Written ===")
    for p in (model_path, shap_bg_path, metadata_path, test_samples_path, parity_report_path):
        print(f"  {p.name:28s} {p.stat().st_size:>10,d} bytes")

    if overall_passed:
        print("\n[PASS] All Stage 1 export and notebook parity checks PASSED.")
        return 0

    print("\n[FAIL] One or more parity checks failed. Inspect backend/artifacts/parity_report.json.", file=sys.stderr)
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
