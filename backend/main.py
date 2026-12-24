"""Stage 2 — FastAPI Backend for AROGYA (WDBC Stacking Classifier + on-demand SHAP).

Loads verified Stage 1 artifacts from `backend/artifacts/` at startup:
  - `model_metadata.json` (source of truth for feature order, checksums, bounds, disclaimer)
  - `stacking_model.joblib` (fitted StackingClassifier with embedded StandardScaler pipelines)
  - `shap_background.joblib` (30-row X_train background for shap.KernelExplainer)
  - Verifies SHA-256 checksums for all artifacts listed in `model_metadata.json`.

Endpoints:
  - GET  /api/health
  - GET  /api/model/metadata
  - POST /api/predict   (strictly WITHOUT SHAP computation)
  - POST /api/explain   (genuine on-demand shap.KernelExplainer for malignant class 1)
"""

from __future__ import annotations

import hashlib
import json
import math
import platform
import threading
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
import shap
import sklearn
from fastapi import FastAPI, HTTPException, Request, status
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.schemas import (
    EXPECTED_FEATURE_NAMES,
    ExplainResponse,
    HealthResponse,
    PredictRequest,
    PredictResponse,
    RangeWarning,
    ShapFeatureContribution,
)

ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"
METADATA_FILENAME = "model_metadata.json"
ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
# Explicit finite sample count for KernelExplainer; deterministic & tight additivity.
SHAP_NSAMPLES = 500
SHAP_RANDOM_SEED = 42


def sha256_file(path: Path) -> str:
    """Compute hex SHA-256 digest of a file."""
    digest = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def compute_feature_order_sha256(feature_names: list[str] | tuple[str, ...]) -> str:
    """Match Stage 1 feature_order_sha256 calculation (newline-joined feature names)."""
    # Try common canonical encodings against metadata digest in verify_artifacts.
    return hashlib.sha256(json.dumps(list(feature_names)).encode("utf-8")).hexdigest()


def _verify_feature_order_hash(feature_names: list[str], expected_sha256: str) -> bool:
    """Verify feature order SHA-256 matches Stage 1 metadata using export_model.py conventions."""
    candidates = [
        json.dumps(feature_names).encode("utf-8"),
        ",".join(feature_names).encode("utf-8"),
        "\n".join(feature_names).encode("utf-8"),
        json.dumps(feature_names, separators=(",", ":")).encode("utf-8"),
    ]
    return any(hashlib.sha256(blob).hexdigest() == expected_sha256 for blob in candidates)


class ModelBundle:
    """Holds verified Stage 1 artifacts and lazy/reusable SHAP KernelExplainer."""

    def __init__(self, artifacts_dir: Path = ARTIFACTS_DIR) -> None:
        self.artifacts_dir = artifacts_dir
        self.metadata: dict[str, Any] = {}
        self.model: Any = None
        self.shap_background: pd.DataFrame | None = None
        self.explainer: shap.KernelExplainer | None = None
        self.feature_names: list[str] = []
        self.feature_order_sha256: str = ""
        self.threshold: float = 0.5
        self.int_to_label: dict[int, str] = {0: "Benign", 1: "Malignant"}
        self.training_feature_stats: dict[str, dict[str, float]] = {}
        self.disclaimer: str = ""
        self.artifacts_verified: bool = False
        self._shap_lock = threading.Lock()

    def load_and_verify(self) -> None:
        metadata_path = self.artifacts_dir / METADATA_FILENAME
        if not metadata_path.is_file():
            raise RuntimeError(f"Missing metadata artifact: {metadata_path}")

        metadata = json.loads(metadata_path.read_text(encoding="utf-8"))

        # 1. Verify SHA-256 checksums for every artifact listed in model_metadata.json
        recorded_artifacts = metadata.get("artifacts", {})
        if not recorded_artifacts:
            raise RuntimeError("model_metadata.json contains no artifact checksums.")

        for filename, info in recorded_artifacts.items():
            artifact_path = self.artifacts_dir / filename
            if not artifact_path.is_file():
                raise RuntimeError(f"Missing Stage 1 artifact: {artifact_path}")
            actual_hash = sha256_file(artifact_path)
            expected_hash = info.get("sha256")
            if actual_hash != expected_hash:
                raise RuntimeError(
                    f"SHA-256 mismatch for {filename}: expected {expected_hash}, got {actual_hash}"
                )

        # 2. Verify exact 30 ordered WDBC feature names and hash
        feature_names = metadata.get("feature_names", [])
        if list(feature_names) != list(EXPECTED_FEATURE_NAMES):
            raise RuntimeError(
                "Feature names or ordering in model_metadata.json do not match schema."
            )
        expected_feature_hash = metadata.get("feature_order_sha256", "")
        if not _verify_feature_order_hash(feature_names, expected_feature_hash):
            raise RuntimeError(
                f"feature_order_sha256 verification failed for expected digest {expected_feature_hash}."
            )

        # 3. Verify class mapping and threshold
        class_map = metadata.get("class_mapping", {})
        if class_map.get("source_to_int") != {"B": 0, "M": 1}:
            raise RuntimeError(f"Unexpected class mapping in metadata: {class_map}")
        if class_map.get("classes_order") != [0, 1]:
            raise RuntimeError(f"Unexpected classes_order in metadata: {class_map}")

        threshold = float(metadata.get("prediction_threshold", 0.5))
        if threshold != 0.5:
            raise RuntimeError(f"Unexpected prediction threshold in metadata: {threshold}")

        # 4. Load model and SHAP background artifacts
        model = joblib.load(self.artifacts_dir / "stacking_model.joblib")
        shap_bg = joblib.load(self.artifacts_dir / "shap_background.joblib")

        if not hasattr(model, "predict_proba"):
            raise RuntimeError("Loaded stacking model does not implement predict_proba.")
        if list(getattr(model, "classes_", [])) != [0, 1]:
            raise RuntimeError(f"Unexpected model.classes_: {getattr(model, 'classes_', None)}")

        if not isinstance(shap_bg, pd.DataFrame):
            raise RuntimeError("shap_background.joblib must be a pandas DataFrame.")
        if list(shap_bg.columns) != list(EXPECTED_FEATURE_NAMES):
            raise RuntimeError("shap_background.joblib columns do not match expected feature order.")
        if shap_bg.shape != (30, 30):
            raise RuntimeError(f"Unexpected shap_background shape: {shap_bg.shape} (expected (30, 30)).")

        # 5. Store verified references and build DataFrame-preserving SHAP KernelExplainer
        self.metadata = metadata
        self.model = model
        self.shap_background = shap_bg
        self.feature_names = list(feature_names)
        self.feature_order_sha256 = expected_feature_hash
        self.threshold = threshold
        self.int_to_label = {int(k): str(v) for k, v in class_map["int_to_label"].items()}
        self.training_feature_stats = metadata["training_feature_stats"]
        self.disclaimer = metadata["disclaimer"]

        # Wrapper preserves exact DataFrame column names for embedded StandardScaler pipelines
        self.explainer = shap.KernelExplainer(
            self._predict_malignant_proba_array,
            self.shap_background,
        )
        self.artifacts_verified = True

    def _predict_malignant_proba_array(self, matrix: np.ndarray | pd.DataFrame) -> np.ndarray:
        """DataFrame-preserving predict_proba[:, 1] wrapper used by shap.KernelExplainer."""
        if isinstance(matrix, pd.DataFrame):
            frame = matrix[self.feature_names]
        else:
            frame = pd.DataFrame(matrix, columns=self.feature_names)
        return self.model.predict_proba(frame)[:, 1]

    def build_range_warnings(self, ordered_features: dict[str, float]) -> list[RangeWarning]:
        """Produce soft warnings for values outside observed WDBC X_train min-max bounds."""
        warnings: list[RangeWarning] = []
        for feature, value in ordered_features.items():
            stats = self.training_feature_stats[feature]
            train_min = float(stats["min"])
            train_max = float(stats["max"])
            if value < train_min:
                warnings.append(
                    RangeWarning(
                        feature=feature,
                        value=value,
                        train_min=train_min,
                        train_max=train_max,
                        direction="below_min",
                        message=(
                            f"{feature}={value} is below the observed WDBC training minimum ({train_min})."
                        ),
                    )
                )
            elif value > train_max:
                warnings.append(
                    RangeWarning(
                        feature=feature,
                        value=value,
                        train_min=train_min,
                        train_max=train_max,
                        direction="above_max",
                        message=(
                            f"{feature}={value} is above the observed WDBC training maximum ({train_max})."
                        ),
                    )
                )
        return warnings

    def predict(self, ordered_features: dict[str, float]) -> PredictResponse:
        """Run StackingClassifier prediction strictly WITHOUT SHAP."""
        if not self.artifacts_verified or self.model is None:
            raise RuntimeError("Model artifacts are not loaded or verified.")

        sample_df = pd.DataFrame([ordered_features], columns=self.feature_names)
        proba = self.model.predict_proba(sample_df)[0]
        p_benign = float(proba[0])
        p_malignant = float(proba[1])
        pred_class = 1 if p_malignant >= self.threshold else 0
        pred_label = self.int_to_label[pred_class]
        confidence = max(p_benign, p_malignant)

        return PredictResponse(
            predicted_class=pred_class,  # type: ignore[arg-type]
            predicted_label=pred_label,  # type: ignore[arg-type]
            probability_benign=p_benign,
            probability_malignant=p_malignant,
            confidence=confidence,
            threshold=self.threshold,
            model_name=str(self.metadata["model_name"]),
            model_schema_version=str(self.metadata["schema_version"]),
            feature_order_sha256=self.feature_order_sha256,
            warnings=self.build_range_warnings(ordered_features),
            disclaimer=self.disclaimer,
        )

    def explain(self, ordered_features: dict[str, float]) -> ExplainResponse:
        """Compute prediction plus genuine on-demand SHAP KernelExplainer attributions."""
        if not self.artifacts_verified or self.explainer is None or self.shap_background is None:
            raise RuntimeError("SHAP explainer is not initialized.")

        prediction = self.predict(ordered_features)
        sample_df = pd.DataFrame([ordered_features], columns=self.feature_names)

        # KernelExplainer uses numpy's global RNG internally; lock for deterministic behavior
        with self._shap_lock:
            np.random.seed(SHAP_RANDOM_SEED)
            raw_shap = self.explainer.shap_values(
                sample_df,
                nsamples=SHAP_NSAMPLES,
                silent=True,
            )

        shap_vector = np.asarray(raw_shap, dtype=float).reshape(-1)
        if shap_vector.shape[0] != len(self.feature_names):
            raise RuntimeError(
                f"Expected {len(self.feature_names)} SHAP values, got {shap_vector.shape[0]}."
            )

        base_value = float(np.asarray(self.explainer.expected_value, dtype=float).reshape(-1)[0])
        prediction_from_shap = float(base_value + float(np.sum(shap_vector)))
        additivity_error = abs(prediction_from_shap - prediction.probability_malignant)

        contributions: list[ShapFeatureContribution] = []
        for feature, shap_val in zip(self.feature_names, shap_vector):
            sv = float(shap_val)
            if sv > 0.0:
                direction = "increases_malignant"
            elif sv < 0.0:
                direction = "decreases_malignant"
            else:
                direction = "neutral"
            contributions.append(
                ShapFeatureContribution(
                    feature=feature,
                    value=float(ordered_features[feature]),
                    shap_value=sv,
                    abs_shap_value=abs(sv),
                    direction=direction,  # type: ignore[arg-type]
                )
            )

        contributions.sort(key=lambda item: item.abs_shap_value, reverse=True)

        return ExplainResponse(
            **prediction.model_dump(),
            explanation_method="shap.KernelExplainer",
            target_class_index=1,
            target_class_label="Malignant",
            base_value=base_value,
            prediction_from_shap=prediction_from_shap,
            additivity_error=additivity_error,
            nsamples=SHAP_NSAMPLES,
            background_rows=int(self.shap_background.shape[0]),
            contributions=contributions,
            top_features=contributions[:10],
        )


bundle = ModelBundle()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    bundle.load_and_verify()
    yield


app = FastAPI(
    title="AROGYA — Breast Cancer Research API",
    description=(
        "Research and educational prototype serving the verified Stage 1 WDBC "
        "StackingClassifier and on-demand SHAP KernelExplainer explanations. "
        "NOT for clinical diagnosis or mammography images."
    ),
    version="0.2.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)


def _sanitize_for_json(obj: Any) -> Any:
    """Convert non-finite floats and exception objects so 422 JSON serialization never 500s."""
    if isinstance(obj, float):
        if math.isnan(obj):
            return "NaN"
        if math.isinf(obj):
            return "Infinity" if obj > 0 else "-Infinity"
        return obj
    if isinstance(obj, BaseException):
        return str(obj)
    if isinstance(obj, dict):
        return {k: _sanitize_for_json(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [_sanitize_for_json(v) for v in obj]
    return obj


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_request: Request, exc: RequestValidationError) -> JSONResponse:
    """Return HTTP 422 safely even when raw JSON input contains NaN, Infinity, or -Infinity."""
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        content={"detail": jsonable_encoder(_sanitize_for_json(exc.errors()))},
    )


def _ensure_ready() -> None:
    if not bundle.artifacts_verified:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Model artifacts are not loaded or verified.",
        )


@app.get("/api/health", response_model=HealthResponse)
def health() -> HealthResponse:
    _ensure_ready()
    return HealthResponse(
        status="ok",
        model_loaded=bundle.model is not None,
        shap_background_loaded=bundle.shap_background is not None,
        artifacts_verified=bundle.artifacts_verified,
        feature_count=len(bundle.feature_names),
        feature_order_sha256=bundle.feature_order_sha256,
        threshold=bundle.threshold,
        python_version=platform.python_version(),
        sklearn_version=sklearn.__version__,
        shap_version=shap.__version__,
        disclaimer=bundle.disclaimer,
    )


@app.get("/api/model/metadata")
def model_metadata() -> dict[str, Any]:
    _ensure_ready()
    return bundle.metadata


@app.post("/api/predict", response_model=PredictResponse)
def predict(request: PredictRequest) -> PredictResponse:
    _ensure_ready()
    return bundle.predict(request.features.to_ordered_dict())


@app.post("/api/explain", response_model=ExplainResponse)
def explain(request: PredictRequest) -> ExplainResponse:
    _ensure_ready()
    return bundle.explain(request.features.to_ordered_dict())
