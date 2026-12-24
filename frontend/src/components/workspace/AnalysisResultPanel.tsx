import { LoaderCircle, Lock, ShieldAlert } from 'lucide-react';
import { cn } from '@/src/lib/utils/cn';
import type { PredictResponse } from '@/src/lib/arogyaApi';

export interface AnalysisResultState {
  modality: 'mammography' | 'wdbc-numerical';
  modelName: string;
  endpoint: string;
  validationState: 'idle' | 'validated-local' | 'invalid';
  validationSummary: string;
  payloadNote?: string;
  isLoading?: boolean;
  connectionError?: string | null;
  prediction?: PredictResponse | null;
  onAnotherAnalysis?: () => void;
}

interface AnalysisResultPanelProps { result: AnalysisResultState; className?: string }
const percent = (value: number) => `${(value * 100).toFixed(2)}%`;

export function AnalysisResultPanel({ result, className }: AnalysisResultPanelProps) {
  const isMammography = result.modality === 'mammography';
  const modalityLabel = isMammography ? 'Mammography X-ray Image (CC / MLO)' : 'WDBC Numerical Features (Digitized FNA)';
  const prediction = result.prediction;
  return (
    <section aria-label="Analysis result schema" className={cn('rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] overflow-hidden', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 bg-slate-50/70 dark:bg-[#0A1220]">
        <div className="flex items-center gap-2.5 min-w-0">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">Analysis Result</h3>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
          <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400 truncate">{result.endpoint}{isMammography ? ' (offline)' : ''}</span>
        </div>
        {result.isLoading ? <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-teal-700 dark:text-teal-400"><LoaderCircle className="h-3 w-3 animate-spin" aria-hidden="true" />Request in progress</span> : prediction ? <span className="text-[11px] font-medium text-teal-700 dark:text-teal-400">Live backend response</span> : result.connectionError ? <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400">Request failed</span> : <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-400"><Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />{isMammography ? 'Image backend disconnected' : 'Awaiting submission'}</span>}
      </div>

      <div className="p-5 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#070D19] p-3.5 space-y-1"><p className="text-[11px] text-slate-500 dark:text-slate-400">Analysis identifier</p><p className="font-mono-tabular text-sm font-semibold text-slate-400 dark:text-slate-500">Not supplied by API</p></div>
          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#070D19] p-3.5 space-y-1"><p className="text-[11px] text-slate-500 dark:text-slate-400">Input modality</p><p className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">{modalityLabel}</p></div>
          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#070D19] p-3.5 space-y-1"><p className="text-[11px] text-slate-500 dark:text-slate-400">Model name &amp; version</p><p className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">{prediction?.model_name ?? result.modelName}</p></div>
          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#070D19] p-3.5 space-y-1"><p className="text-[11px] text-slate-500 dark:text-slate-400">{isMammography ? 'Image model output' : 'Model output · B = 0, M = 1'}</p><p className={cn('text-xs font-semibold', prediction?.predicted_class === 1 ? 'text-rose-700 dark:text-rose-300' : prediction?.predicted_class === 0 ? 'text-teal-700 dark:text-teal-300' : 'text-slate-500 dark:text-slate-400')}>{prediction ? `${prediction.predicted_label} (${prediction.predicted_class})` : result.isLoading ? 'Calculating…' : isMammography ? 'No image model connected' : 'Awaiting prediction'}</p></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 rounded-md border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Class Scores &amp; Uncertainty</p>
            <dl className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2"><dt className="text-slate-500 dark:text-slate-400">{isMammography ? 'Raw model score' : 'Probability benign · class 0'}</dt><dd className="font-mono-tabular text-slate-700 dark:text-slate-300">{prediction ? percent(prediction.probability_benign) : '—'}</dd></div>
              <div className="flex items-center justify-between gap-2"><dt className="text-slate-500 dark:text-slate-400">{isMammography ? 'Calibrated score' : 'Probability malignant · class 1'}</dt><dd className="font-mono-tabular text-slate-700 dark:text-slate-300">{prediction ? percent(prediction.probability_malignant) : '—'}</dd></div>
              <div className="flex items-center justify-between gap-2"><dt className="text-slate-500 dark:text-slate-400">{isMammography ? 'Uncertainty interval' : 'Decision threshold'}</dt><dd className="font-mono-tabular text-slate-700 dark:text-slate-300">{prediction ? percent(prediction.threshold) : '—'}</dd></div>
              {isMammography && <div className="flex items-center justify-between gap-2"><dt className="text-slate-500 dark:text-slate-400">Candidate regions</dt><dd className="font-mono-tabular text-slate-400 dark:text-slate-500">—</dd></div>}
            </dl>
            <p className="border-t border-slate-200 dark:border-slate-800 pt-2.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">Numerical outputs are model estimates for WDBC FNA data, not diagnostic certainty. Mammography preview is not analyzed by this tabular API.</p>
            {prediction?.warnings.length ? <div role="status" className="border-t border-amber-500/30 pt-2.5 space-y-1"><p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">Training range warnings</p>{prediction.warnings.map((warning, index) => <p key={`${warning.feature}-${index}`} className="text-[10px] text-slate-600 dark:text-slate-400">{warning.message}</p>)}</div> : null}
          </div>

          <div className="lg:col-span-4 rounded-md border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-[#070D19] p-4 flex flex-col justify-between space-y-2">
            <div className="space-y-1"><p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Explainability Output Slot</p><p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{isMammography ? 'Reserved for verified Grad-CAM saliency maps, bounding boxes, or segmentation masks returned by a separate trained PyTorch model.' : 'Request genuine SHAP feature attributions on the Explainable AI page after a successful numerical prediction.'}</p></div>
            <p className="font-mono-tabular text-[11px] text-slate-400 dark:text-slate-500">{isMammography ? 'No image visualization generated' : 'SHAP runs only when requested'}</p>
          </div>

          <div className="lg:col-span-4 rounded-md border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Processing &amp; Local Validation</p>
            <dl className="space-y-2 text-xs">
              <div className="flex items-start justify-between gap-2"><dt className="text-slate-500 dark:text-slate-400 shrink-0">Client check</dt><dd className={cn('text-right font-medium', result.validationState === 'validated-local' ? 'text-teal-700 dark:text-teal-400' : result.validationState === 'invalid' ? 'text-amber-700 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400')}>{result.validationSummary}</dd></div>
              {!isMammography && <div className="flex items-center justify-between gap-2"><dt className="text-slate-500 dark:text-slate-400">Model threshold</dt><dd className="font-mono-tabular text-slate-700 dark:text-slate-300">{prediction ? percent(prediction.threshold) : '—'}</dd></div>}
              <div className="flex items-center justify-between gap-2"><dt className="text-slate-500 dark:text-slate-400">API status</dt><dd className="font-mono-tabular text-slate-500 dark:text-slate-400">{result.isLoading ? 'Processing' : prediction ? 'Complete' : result.connectionError ? 'Unavailable' : isMammography ? 'Offline' : 'Ready'}</dd></div>
            </dl>
            {result.payloadNote && <p className="border-t border-slate-200 dark:border-slate-800 pt-2.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">{result.payloadNote}</p>}
          </div>
        </div>

        {result.isLoading && <div role="status" className="flex items-center gap-2 rounded-md bg-teal-50 dark:bg-teal-500/10 px-3 py-2 text-xs text-teal-800 dark:text-teal-300"><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />Waiting for the verified FastAPI model…</div>}
        {result.connectionError && <div role="alert" className="rounded-md border border-amber-500/40 bg-amber-50/70 dark:bg-amber-500/10 px-4 py-3 text-xs text-slate-800 dark:text-slate-200"><strong>Backend request error:</strong> {result.connectionError}</div>}
        {prediction && result.onAnotherAnalysis && <button type="button" onClick={result.onAnotherAnalysis} className="rounded-md border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">Run another analysis</button>}

        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-[#0A1220] px-4 py-3 flex items-start gap-2.5">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400"><strong className="font-semibold text-slate-900 dark:text-slate-200">Research-only interface:</strong>{' '}{isMammography ? 'No mammography model has been trained or validated. Image previews remain local in your browser and have not been clinically analyzed.' : 'AROGYA is a research and educational prototype. Predictions are statistical estimates from the UCI Wisconsin Diagnostic Breast Cancer dataset and are not a medical diagnosis or clinical recommendation. Results must not replace professional medical assessment.'}</p>
        </div>
      </div>
    </section>
  );
}
