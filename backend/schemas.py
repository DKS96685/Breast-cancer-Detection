"""Pydantic schemas and strict input validation for the AROGYA Stage 2 API."""

from __future__ import annotations

import math
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

EXPECTED_FEATURE_NAMES: tuple[str, ...] = (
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
)


def _validate_non_negative_finite_number(value: Any) -> float:
    """Reject booleans, strings, nulls, non-finite floats, and negative values."""
    if value is None:
        raise ValueError("Value must not be null.")
    if isinstance(value, bool):
        raise ValueError("Boolean values are not allowed; provide a numeric value.")
    if isinstance(value, str):
        raise ValueError("String values are not allowed; provide a JSON number.")
    if not isinstance(value, (int, float)):
        raise ValueError("Value must be a finite non-negative number.")

    numeric = float(value)
    if not math.isfinite(numeric):
        raise ValueError("Value must be finite (NaN, Inf, and -Inf are not allowed).")
    if numeric < 0.0:
        raise ValueError("Value must be non-negative (>= 0).")
    return numeric


class FeaturesInput(BaseModel):
    """Exact 30 ordered WDBC tabular FNA cytology features."""

    model_config = ConfigDict(extra="forbid", strict=True)

    radius1: float = Field(..., ge=0, allow_inf_nan=False)
    texture1: float = Field(..., ge=0, allow_inf_nan=False)
    perimeter1: float = Field(..., ge=0, allow_inf_nan=False)
    area1: float = Field(..., ge=0, allow_inf_nan=False)
    smoothness1: float = Field(..., ge=0, allow_inf_nan=False)
    compactness1: float = Field(..., ge=0, allow_inf_nan=False)
    concavity1: float = Field(..., ge=0, allow_inf_nan=False)
    concave_points1: float = Field(..., ge=0, allow_inf_nan=False)
    symmetry1: float = Field(..., ge=0, allow_inf_nan=False)
    fractal_dimension1: float = Field(..., ge=0, allow_inf_nan=False)
    radius2: float = Field(..., ge=0, allow_inf_nan=False)
    texture2: float = Field(..., ge=0, allow_inf_nan=False)
    perimeter2: float = Field(..., ge=0, allow_inf_nan=False)
    area2: float = Field(..., ge=0, allow_inf_nan=False)
    smoothness2: float = Field(..., ge=0, allow_inf_nan=False)
    compactness2: float = Field(..., ge=0, allow_inf_nan=False)
    concavity2: float = Field(..., ge=0, allow_inf_nan=False)
    concave_points2: float = Field(..., ge=0, allow_inf_nan=False)
    symmetry2: float = Field(..., ge=0, allow_inf_nan=False)
    fractal_dimension2: float = Field(..., ge=0, allow_inf_nan=False)
    radius3: float = Field(..., ge=0, allow_inf_nan=False)
    texture3: float = Field(..., ge=0, allow_inf_nan=False)
    perimeter3: float = Field(..., ge=0, allow_inf_nan=False)
    area3: float = Field(..., ge=0, allow_inf_nan=False)
    smoothness3: float = Field(..., ge=0, allow_inf_nan=False)
    compactness3: float = Field(..., ge=0, allow_inf_nan=False)
    concavity3: float = Field(..., ge=0, allow_inf_nan=False)
    concave_points3: float = Field(..., ge=0, allow_inf_nan=False)
    symmetry3: float = Field(..., ge=0, allow_inf_nan=False)
    fractal_dimension3: float = Field(..., ge=0, allow_inf_nan=False)

    @field_validator("*", mode="before")
    @classmethod
    def check_strict_numeric(cls, value: Any) -> float:
        return _validate_non_negative_finite_number(value)

    def to_ordered_dict(self) -> dict[str, float]:
        """Return feature dict strictly ordered to match Stage 1 artifact training order."""
        return {name: float(getattr(self, name)) for name in EXPECTED_FEATURE_NAMES}


class PredictRequest(BaseModel):
    """Request payload for /api/predict and /api/explain."""

    model_config = ConfigDict(extra="forbid", strict=True)

    features: FeaturesInput


class RangeWarning(BaseModel):
    """Soft warning when a feature falls outside observed X_train min-max bounds."""

    feature: str
    value: float
    train_min: float
    train_max: float
    direction: Literal["below_min", "above_max"]
    message: str


class PredictResponse(BaseModel):
    """Response payload for POST /api/predict (computed without SHAP)."""

    predicted_class: Literal[0, 1]
    predicted_label: Literal["Benign", "Malignant"]
    probability_benign: float
    probability_malignant: float
    confidence: float
    threshold: float
    model_name: str
    model_schema_version: str
    feature_order_sha256: str
    warnings: list[RangeWarning]
    disclaimer: str


class ShapFeatureContribution(BaseModel):
    """Single feature attribution towards malignant class (class 1) probability."""

    feature: str
    value: float
    shap_value: float
    abs_shap_value: float
    direction: Literal["increases_malignant", "decreases_malignant", "neutral"]


class ExplainResponse(PredictResponse):
    """Response payload for POST /api/explain with genuine SHAP KernelExplainer attributions."""

    explanation_method: Literal["shap.KernelExplainer"]
    target_class_index: Literal[1]
    target_class_label: Literal["Malignant"]
    base_value: float
    prediction_from_shap: float
    additivity_error: float
    nsamples: int
    background_rows: int
    contributions: list[ShapFeatureContribution]
    top_features: list[ShapFeatureContribution]


class HealthResponse(BaseModel):
    """Response payload for GET /api/health."""

    status: Literal["ok"]
    model_loaded: bool
    shap_background_loaded: bool
    artifacts_verified: bool
    feature_count: int
    feature_order_sha256: str
    threshold: float
    python_version: str
    sklearn_version: str
    shap_version: str
    disclaimer: str
