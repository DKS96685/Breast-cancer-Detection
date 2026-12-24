import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, LoaderCircle, RotateCcw } from 'lucide-react';
import { WDBC_SUMMARY } from '@/src/lib/data/platform';
import { arogyaApi, buildWdbcFeatures, clearExplainFeatures, saveExplainFeatures, type HealthResponse, type PredictResponse } from '@/src/lib/arogyaApi';
import { AnalysisResultPanel, type AnalysisResultState } from '@/src/components/workspace/AnalysisResultPanel';
import { cn } from '@/src/lib/utils/cn';

const VARIANTS = [
  { label: 'Mean', suffix: '_mean' },
  { label: 'Std. Error', suffix: '_se' },
  { label: 'Worst', suffix: '_worst' },
] as const;

const FEATURE_UNITS: Record<string, string> = {
  Radius: 'Digitized FNA pixel distance (nucleus center to perimeter)',
  Texture: 'Gray-scale intensity standard deviation (unitless pixel scale)',
  Perimeter: 'Nuclear contour length (digitized FNA pixel scale)',
  Area: 'Enclosed nuclear area (square pixel scale)',
  Smoothness: 'Local radial length variation (dimensionless index)',
  Compactness: '(perimeter² / area) − 1.0 (dimensionless ratio)',
  Concavity: 'Severity of concave contour portions (dimensionless)',
  'Concave points': 'Count / mean number of concave boundary notches',
  Symmetry: 'Nuclear axis balance score (dimensionless)',
  'Fractal dimension': 'Coastline approximation complexity (dimensionless)',
};

function makeFieldKey(featureName: string, suffix: string): string {
  return `${featureName.toLowerCase().replace(/\s+/g, '_')}${suffix}`;
}

export function NumericalAnalysisPanel() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [invalidSubmitted, setInvalidSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState<PredictResponse | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([arogyaApi.health(), arogyaApi.metadata()])
      .then(([result]) => { if (active) { setHealth(result); setHealthError(null); } })
      .catch((error: unknown) => { if (active) setHealthError(error instanceof Error ? error.message : 'Backend health check failed.'); });
    return () => { active = false; };
  }, []);

  const allFieldKeys = useMemo(() => WDBC_SUMMARY.baseFeatures.flatMap((feature) => VARIANTS.map((variant) => makeFieldKey(feature.name, variant.suffix))), []);
  const fieldValidation = useMemo(() => {
    let filled = 0;
    let invalid = 0;
    const errors: Record<string, string> = {};
    for (const key of allFieldKeys) {
      const raw = (values[key] ?? '').trim();
      if (!raw) continue;
      filled += 1;
      const number = Number(raw);
      if (!Number.isFinite(number)) { invalid += 1; errors[key] = 'Enter a valid number'; }
      else if (number < 0) { invalid += 1; errors[key] = 'Must be non-negative'; }
    }
    return { filled, invalid, missing: allFieldKeys.length - filled, errors };
  }, [allFieldKeys, values]);

  const handleFieldChange = (key: string, value: string) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    setInvalidSubmitted(false);
    setPrediction(null);
    setRequestError(null);
    clearExplainFeatures();
  };

  const handleClear = () => {
    setValues({});
    setInvalidSubmitted(false);
    setPrediction(null);
    setRequestError(null);
    clearExplainFeatures();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPrediction(null);
    setRequestError(null);
    if (fieldValidation.invalid > 0 || fieldValidation.missing > 0) {
      setInvalidSubmitted(true);
      return;
    }
    setInvalidSubmitted(false);
    setIsLoading(true);
    clearExplainFeatures();
    try {
      const features = buildWdbcFeatures(values);
      const result = await arogyaApi.predict({ features });
      setPrediction(result);
      saveExplainFeatures(features);
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : 'Prediction request failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const resultState: AnalysisResultState = {
    modality: 'wdbc-numerical',
    modelName: prediction?.model_name ?? 'Verified WDBC StackingClassifier',
    endpoint: 'POST /api/predict',
    validationState: invalidSubmitted ? 'invalid' : fieldValidation.invalid > 0 ? 'invalid' : fieldValidation.filled === 30 ? 'validated-local' : 'idle',
    validationSummary: invalidSubmitted
      ? `${fieldValidation.missing} missing, ${fieldValidation.invalid} invalid; no request sent.`
      : `${fieldValidation.filled} / 30 fields entered${prediction ? ' · API request succeeded' : ''}`,
    payloadNote: 'Only the backend response supplies the prediction and probabilities. SHAP is computed separately, only when requested.',
    isLoading,
    connectionError: requestError,
    prediction,
    onAnotherAnalysis: handleClear,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-[#0A1220] px-4 py-3 text-xs">
        <p className="text-slate-700 dark:text-slate-300"><strong className="font-semibold text-slate-900 dark:text-slate-100">WDBC numerical FNA analysis:</strong>{' '}These 30 numerical inputs describe cell-nucleus measurements extracted from fine-needle aspirate samples. They are not mammography images or tumour size alone.</p>
        <span className={cn('font-mono-tabular text-[11px] whitespace-nowrap', health ? 'text-teal-700 dark:text-teal-400' : 'text-amber-700 dark:text-amber-400')}>
          {health ? `API ready · ${health.feature_count} features · threshold ${health.threshold}` : healthError ? 'API unavailable' : 'Checking API…'}
        </span>
      </div>
      {healthError && <p role="status" className="rounded-md border border-amber-500/40 bg-amber-50/70 dark:bg-amber-500/10 px-4 py-2 text-xs text-slate-700 dark:text-slate-300">Health check: {healthError}</p>}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1"><p className="text-xs font-medium text-slate-700 dark:text-slate-300">Connected model</p><p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Verified WDBC StackingClassifier · class 0 = Benign, class 1 = Malignant</p></div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400 mr-1">{fieldValidation.filled} / 30 entered</span>
            <button type="button" onClick={handleClear} disabled={isLoading} className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"><RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />Clear fields</button>
            <button type="submit" disabled={isLoading} className="inline-flex items-center gap-1.5 rounded-md bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400 disabled:cursor-wait disabled:opacity-60">
              {isLoading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
              {isLoading ? 'Predicting…' : 'Run prediction'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {WDBC_SUMMARY.baseFeatures.map((feature) => (
            <fieldset key={feature.index} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-4 space-y-3">
              <legend className="sr-only">{feature.name} nuclear measurements</legend>
              <div className="space-y-0.5 border-b border-slate-200 dark:border-slate-800 pb-2.5">
                <div className="flex items-baseline justify-between gap-2"><span className="text-sm font-semibold text-slate-900 dark:text-slate-100"><span className="font-mono-tabular text-xs text-teal-700 dark:text-teal-400 mr-2">{String(feature.index).padStart(2, '0')}</span>{feature.name}</span><span className="text-[11px] text-slate-500 dark:text-slate-400">Mean · SE · Worst</span></div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{FEATURE_UNITS[feature.name] ?? feature.description}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {VARIANTS.map((variant, index) => {
                  const key = makeFieldKey(feature.name, variant.suffix);
                  const error = fieldValidation.errors[key];
                  return <label key={key} className="block space-y-1">
                    <span className="flex items-center justify-between text-[11px] font-medium text-slate-600 dark:text-slate-300"><span>{variant.label}</span><span className="font-mono-tabular text-[10px] text-slate-400">_{index + 1}</span></span>
                    <input type="number" min="0" step="any" inputMode="decimal" required disabled={isLoading} value={values[key] ?? ''} onChange={(event) => handleFieldChange(key, event.target.value)} placeholder="Enter numeric value" aria-invalid={Boolean(error)} className={cn('w-full rounded-md border bg-slate-50 dark:bg-[#070D19] px-2.5 py-1.5 font-mono-tabular text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/60 disabled:opacity-60', error ? 'border-amber-500 dark:border-amber-500' : 'border-slate-200 dark:border-slate-700')} />
                    {error && <span className="block text-[10px] text-amber-700 dark:text-amber-400">{error}</span>}
                  </label>;
                })}
              </div>
            </fieldset>
          ))}
        </div>
        {invalidSubmitted && <div role="alert" className="rounded-md border border-amber-500/40 bg-amber-50/70 dark:bg-amber-500/10 px-4 py-3 text-xs text-slate-800 dark:text-slate-200">Incomplete or invalid vector: {fieldValidation.missing} field(s) missing and {fieldValidation.invalid} invalid value(s). Enter finite, non-negative numbers in all 30 fields. No API request was sent.</div>}
      </form>

      <AnalysisResultPanel result={resultState} />
    </div>
  );
}
