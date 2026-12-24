export const WDBC_FEATURE_NAMES = [
  'radius1', 'texture1', 'perimeter1', 'area1', 'smoothness1', 'compactness1', 'concavity1', 'concave_points1', 'symmetry1', 'fractal_dimension1',
  'radius2', 'texture2', 'perimeter2', 'area2', 'smoothness2', 'compactness2', 'concavity2', 'concave_points2', 'symmetry2', 'fractal_dimension2',
  'radius3', 'texture3', 'perimeter3', 'area3', 'smoothness3', 'compactness3', 'concavity3', 'concave_points3', 'symmetry3', 'fractal_dimension3',
] as const;

export type WdbcFeatureName = (typeof WDBC_FEATURE_NAMES)[number];
export type WdbcFeatures = Record<WdbcFeatureName, number>;
export interface PredictRequest { features: WdbcFeatures }

export interface RangeWarning {
  feature: string; value: number; train_min: number; train_max: number;
  direction: 'below_min' | 'above_max'; message: string;
}

export interface PredictResponse {
  predicted_class: 0 | 1;
  predicted_label: 'Benign' | 'Malignant';
  probability_benign: number;
  probability_malignant: number;
  confidence: number;
  threshold: number;
  model_name: string;
  model_schema_version: string;
  feature_order_sha256: string;
  warnings: RangeWarning[];
  disclaimer: string;
}

export interface ShapFeatureContribution {
  feature: string; value: number; shap_value: number; abs_shap_value: number;
  direction: 'increases_malignant' | 'decreases_malignant' | 'neutral';
}

export interface ExplainResponse extends PredictResponse {
  explanation_method: 'shap.KernelExplainer';
  target_class_index: 1;
  target_class_label: 'Malignant';
  base_value: number;
  prediction_from_shap: number;
  additivity_error: number;
  nsamples: number;
  background_rows: number;
  contributions: ShapFeatureContribution[];
  top_features: ShapFeatureContribution[];
}

export interface HealthResponse {
  status: 'ok'; model_loaded: boolean; shap_background_loaded: boolean;
  artifacts_verified: boolean; feature_count: number; feature_order_sha256: string;
  threshold: number; python_version: string; sklearn_version: string;
  shap_version: string; disclaimer: string;
}

export type ModelMetadata = Record<string, unknown>;

export class ArogyaApiError extends Error {
  constructor(message: string, readonly status?: number) { super(message); this.name = 'ArogyaApiError'; }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}), ...init?.headers },
    });
  } catch {
    throw new ArogyaApiError('Could not reach the AROGYA API. Confirm that the FastAPI server is running on port 8001.');
  }
  let body: unknown;
  try { body = await response.json(); } catch { body = undefined; }
  if (!response.ok) {
    const detail = typeof body === 'object' && body !== null && 'detail' in body ? (body as { detail: unknown }).detail : undefined;
    const message = typeof detail === 'string' ? detail : Array.isArray(detail)
      ? detail.map((item) => typeof item === 'object' && item && 'msg' in item ? String((item as { msg: unknown }).msg) : String(item)).join('; ')
      : `API request failed (${response.status}).`;
    throw new ArogyaApiError(message, response.status);
  }
  return body as T;
}

export const arogyaApi = {
  health: () => request<HealthResponse>('/api/health'),
  metadata: () => request<ModelMetadata>('/api/model/metadata'),
  predict: (payload: PredictRequest) => request<PredictResponse>('/api/predict', { method: 'POST', body: JSON.stringify(payload) }),
  explain: (payload: PredictRequest) => request<ExplainResponse>('/api/explain', { method: 'POST', body: JSON.stringify(payload) }),
};

const VARIANT_FOR_SUFFIX = { '1': 'mean', '2': 'se', '3': 'worst' } as const;
const SAVED_FEATURES_KEY = 'arogya:last-wdbc-features';

export function buildWdbcFeatures(values: Record<string, string>): WdbcFeatures {
  const entries = WDBC_FEATURE_NAMES.map((featureName) => {
    const suffix = featureName.slice(-1) as keyof typeof VARIANT_FOR_SUFFIX;
    const uiKey = `${featureName.slice(0, -1)}_${VARIANT_FOR_SUFFIX[suffix]}`;
    const rawValue = values[uiKey]?.trim();
    if (!rawValue) throw new ArogyaApiError(`Missing required WDBC input: ${featureName}.`);
    const value = Number(rawValue);
    if (!Number.isFinite(value) || value < 0) throw new ArogyaApiError(`Invalid WDBC input: ${featureName} must be a finite, non-negative number.`);
    return [featureName, value] as const;
  });
  return Object.fromEntries(entries) as WdbcFeatures;
}

export function saveExplainFeatures(features: WdbcFeatures): void {
  try { sessionStorage.setItem(SAVED_FEATURES_KEY, JSON.stringify(features)); } catch { /* storage may be unavailable */ }
}
export function clearExplainFeatures(): void {
  try { sessionStorage.removeItem(SAVED_FEATURES_KEY); } catch { /* storage may be unavailable */ }
}
export function loadExplainFeatures(): WdbcFeatures | null {
  try {
    const raw = sessionStorage.getItem(SAVED_FEATURES_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || WDBC_FEATURE_NAMES.some((name) => typeof (parsed as Record<string, unknown>)[name] !== 'number')) return null;
    return parsed as WdbcFeatures;
  } catch { return null; }
}
