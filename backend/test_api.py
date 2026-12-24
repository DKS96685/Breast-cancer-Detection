"""Stage 2 automated test suite for the AROGYA FastAPI backend."""

from __future__ import annotations

import json
import math
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from backend.main import ModelBundle, app, bundle
from backend.schemas import EXPECTED_FEATURE_NAMES

ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"
TEST_SAMPLES_PATH = ARTIFACTS_DIR / "test_samples.json"


def _load_test_samples() -> list[dict]:
    payload = json.loads(TEST_SAMPLES_PATH.read_text(encoding="utf-8"))
    assert payload["feature_order"] == list(EXPECTED_FEATURE_NAMES)
    return payload["samples"]


ALL_SAMPLES = _load_test_samples()
SAMPLE_BY_INDEX = {s["wdbc_index"]: s for s in ALL_SAMPLES}


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_health_endpoint(client: TestClient):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["model_loaded"] is True
    assert data["shap_background_loaded"] is True
    assert data["artifacts_verified"] is True
    assert data["feature_count"] == 30
    assert data["threshold"] == 0.5
    assert "do NOT constitute a medical diagnosis" in data["disclaimer"]


def test_model_metadata_endpoint(client: TestClient):
    resp = client.get("/api/model/metadata")
    assert resp.status_code == 200
    data = resp.json()
    assert data["feature_count"] == 30
    assert data["feature_names"] == list(EXPECTED_FEATURE_NAMES)
    assert data["class_mapping"]["source_to_int"] == {"B": 0, "M": 1}
    assert data["class_mapping"]["int_to_label"] == {"0": "Benign", "1": "Malignant"}
    assert data["prediction_threshold"] == 0.5
    assert "X_train only" in data["training_feature_stats_source"]
    assert "do NOT constitute a medical diagnosis" in data["disclaimer"]


@pytest.mark.parametrize("origin", ["http://localhost:3000", "http://127.0.0.1:3000"])
def test_cors_allows_configured_local_origins(client: TestClient, origin: str):
    resp = client.options(
        "/api/predict",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type",
        },
    )
    assert resp.status_code == 200
    assert resp.headers.get("access-control-allow-origin") == origin


def test_cors_blocks_disallowed_origin(client: TestClient):
    resp = client.options(
        "/api/predict",
        headers={
            "Origin": "https://untrusted.example.com",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert "access-control-allow-origin" not in resp.headers


@pytest.mark.parametrize("sample", ALL_SAMPLES, ids=lambda s: f"wdbc_{s['wdbc_index']}")
def test_predict_parity_all_11_holdout_samples(client: TestClient, sample: dict):
    resp = client.post("/api/predict", json={"features": sample["features"]})
    assert resp.status_code == 200
    data = resp.json()

    assert data["predicted_class"] == sample["expected_predicted_class"]
    expected_label = "Malignant" if sample["expected_predicted_class"] == 1 else "Benign"
    assert data["predicted_label"] == expected_label
    assert math.isclose(data["probability_benign"], sample["expected_p_benign"], abs_tol=1e-6)
    assert math.isclose(data["probability_malignant"], sample["expected_p_malignant"], abs_tol=1e-6)
    assert math.isclose(data["probability_benign"] + data["probability_malignant"], 1.0, abs_tol=1e-9)
    assert math.isclose(
        data["confidence"],
        max(data["probability_benign"], data["probability_malignant"]),
        abs_tol=1e-12,
    )
    assert data["threshold"] == 0.5
    assert "do NOT constitute a medical diagnosis" in data["disclaimer"]


def test_predict_does_not_compute_shap(client: TestClient, monkeypatch: pytest.MonkeyPatch):
    def _fail_if_called(*_args, **_kwargs):
        raise AssertionError("POST /api/predict must NOT invoke SHAP.")

    monkeypatch.setattr(bundle.explainer, "shap_values", _fail_if_called)
    sample = SAMPLE_BY_INDEX[120]
    resp = client.post("/api/predict", json={"features": sample["features"]})
    assert resp.status_code == 200
    data = resp.json()
    assert "contributions" not in data
    assert "base_value" not in data


def test_reject_missing_feature(client: TestClient):
    features = dict(SAMPLE_BY_INDEX[120]["features"])
    features.pop("radius1")
    resp = client.post("/api/predict", json={"features": features})
    assert resp.status_code == 422


def test_reject_extra_feature(client: TestClient):
    features = dict(SAMPLE_BY_INDEX[120]["features"])
    features["unexpected_feature"] = 1.23
    resp = client.post("/api/predict", json={"features": features})
    assert resp.status_code == 422


def test_reject_extra_top_level_field(client: TestClient):
    payload = {"features": dict(SAMPLE_BY_INDEX[120]["features"]), "extra": 1}
    resp = client.post("/api/predict", json=payload)
    assert resp.status_code == 422


@pytest.mark.parametrize("bad_value", [True, False, "12.3", None, -0.001, -5])
def test_reject_invalid_scalar_types_and_negatives(client: TestClient, bad_value):
    features = dict(SAMPLE_BY_INDEX[120]["features"])
    features["radius1"] = bad_value
    resp = client.post("/api/predict", json={"features": features})
    assert resp.status_code == 422


@pytest.mark.parametrize("token", ["NaN", "Infinity", "-Infinity"])
def test_reject_non_finite_json_tokens(client: TestClient, token: str):
    features = dict(SAMPLE_BY_INDEX[120]["features"])
    raw = json.dumps({"features": features})
    # Replace numeric value of radius1 with non-finite JSON token
    target = f'"radius1": {features["radius1"]}'
    assert target in raw
    bad_raw = raw.replace(target, f'"radius1": {token}', 1)
    resp = client.post(
        "/api/predict",
        content=bad_raw,
        headers={"Content-Type": "application/json"},
    )
    assert resp.status_code == 422


def test_soft_warning_for_out_of_training_range_values(client: TestClient):
    features = dict(SAMPLE_BY_INDEX[120]["features"])
    features["radius1"] = 50.0  # above train max 28.11
    features["smoothness1"] = 0.01  # below train min 0.06251
    resp = client.post("/api/predict", json={"features": features})
    assert resp.status_code == 200
    data = resp.json()
    warnings_by_feature = {w["feature"]: w for w in data["warnings"]}
    assert "radius1" in warnings_by_feature
    assert warnings_by_feature["radius1"]["direction"] == "above_max"
    assert "smoothness1" in warnings_by_feature
    assert warnings_by_feature["smoothness1"]["direction"] == "below_min"


@pytest.mark.parametrize("sample_index", [120, 250, 73, 99])
def test_explain_shap_additivity_and_parity(client: TestClient, sample_index: int):
    sample = SAMPLE_BY_INDEX[sample_index]
    resp = client.post("/api/explain", json={"features": sample["features"]})
    assert resp.status_code == 200
    data = resp.json()

    assert data["explanation_method"] == "shap.KernelExplainer"
    assert data["target_class_index"] == 1
    assert data["target_class_label"] == "Malignant"
    assert data["background_rows"] == 30
    assert data["predicted_class"] == sample["expected_predicted_class"]
    assert math.isclose(data["probability_malignant"], sample["expected_p_malignant"], abs_tol=1e-6)
    assert len(data["contributions"]) == 30
    assert len(data["top_features"]) == 10

    # Sorted descending by abs_shap_value
    abs_vals = [c["abs_shap_value"] for c in data["contributions"]]
    assert abs_vals == sorted(abs_vals, reverse=True)

    # Genuine SHAP additivity: base_value + sum(shap_values) ~= P(Malignant)
    reconstructed = data["base_value"] + sum(c["shap_value"] for c in data["contributions"])
    assert math.isclose(reconstructed, data["prediction_from_shap"], abs_tol=1e-10)
    assert data["additivity_error"] < 1e-4
    assert math.isclose(reconstructed, data["probability_malignant"], abs_tol=1e-4)
    assert "do NOT constitute a medical diagnosis" in data["disclaimer"]


def test_checksum_mismatch_rejected_at_startup(monkeypatch: pytest.MonkeyPatch):
    import backend.main as main_mod

    real_sha256 = main_mod.sha256_file

    def _tampered_sha256(path: Path) -> str:
        if path.name == "stacking_model.joblib":
            return "0" * 64
        return real_sha256(path)

    monkeypatch.setattr(main_mod, "sha256_file", _tampered_sha256)
    bad_bundle = ModelBundle(ARTIFACTS_DIR)
    with pytest.raises(RuntimeError, match="SHA-256 mismatch"):
        bad_bundle.load_and_verify()
