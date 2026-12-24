import {
  ArrowRight,
  Cpu,
  Layers,
  Plus,
  ScanEye,
  SlidersHorizontal,
} from 'lucide-react';
import type { RoutePath } from '@/src/types/research';
import type { Theme } from '@/src/hooks/useTheme';
import { BASELINE_CV_MODELS, WDBC_SUMMARY } from '@/src/lib/data/platform';
import { DatasetCompositionChart } from '@/src/components/dashboard/DatasetCompositionChart';
import { ModelCvChart } from '@/src/components/dashboard/ModelCvChart';
import { ResearchDisclaimer } from '@/src/components/shared/ResearchDisclaimer';
import { formatMetric } from '@/src/lib/utils/cn';

interface WorkspaceHomeViewProps {
  theme: Theme;
  onNavigate: (route: RoutePath) => void;
}

const TELEMETRY_SPECS = [
  { label: 'COHORT (WDBC)', value: `${WDBC_SUMMARY.totalSamples} × ${WDBC_SUMMARY.numericalFeatures}`, sub: 'Digitized FNA matrix' },
  { label: 'CLASS SPLIT', value: `${WDBC_SUMMARY.benignCount} B / ${WDBC_SUMMARY.malignantCount} M`, sub: `${WDBC_SUMMARY.benignPercent.toFixed(1)}% / ${WDBC_SUMMARY.malignantPercent.toFixed(1)}%` },
  { label: 'TOP 5-FOLD CV AUC', value: formatMetric(BASELINE_CV_MODELS[0].rocAuc), sub: 'Logistic Regression (train CV)' },
  { label: 'IMAGING PIPELINE', value: 'CC / MLO', sub: 'Dual-task PyTorch spec' },
];

export function WorkspaceHomeView({ theme, onNavigate }: WorkspaceHomeViewProps) {
  return (
    <div className="space-y-6 pb-4">
      {/* 1. Compact Clinical Engineering Header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="font-mono-tabular text-[11px] font-semibold tracking-widest text-teal-700 dark:text-teal-400">
            AROGYA · WORKSPACE OVERVIEW
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
            Analysis Console
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Launch numerical WDBC validation or client-side mammography preview from one clinical interface.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/workspace')}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-teal-700 to-cyan-700 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-95 dark:from-teal-500 dark:to-sky-500 dark:text-slate-950 transition-opacity whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Analysis</span>
        </button>
      </section>

      {/* 2. Verified Technical Spec Strip */}
      <section
        aria-label="Verified technical specifications"
        className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200/90 dark:divide-[#182740] rounded-2xl border border-slate-200/90 dark:border-[#182740] bg-white dark:bg-[#0A1220] overflow-hidden"
      >
        {TELEMETRY_SPECS.map((spec) => (
          <div key={spec.label} className="p-4 sm:p-5 space-y-1">
            <p className="font-mono-tabular text-[10px] font-semibold tracking-widest text-slate-500 dark:text-slate-400">
              {spec.label}
            </p>
            <p className="font-mono-tabular text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50">
              {spec.value}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{spec.sub}</p>
          </div>
        ))}
      </section>

      {/* 3. Dual-Modality Engineering Launchers */}
      <section aria-label="Analysis pathways" className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <button
          type="button"
          onClick={() => onNavigate('/image-intelligence')}
          className="group flex flex-col justify-between gap-5 rounded-2xl border border-slate-200/90 dark:border-[#182740] bg-white dark:bg-[#0A1220] p-6 text-left hover:border-teal-600/70 dark:hover:border-teal-400/60 transition-colors"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                <ScanEye className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                PATHWAY A · X-RAY VIEWER
              </span>
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                Mammography Image Viewer
              </h2>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Optical preview canvas with zoom/fit, compare/single toggle, metadata readout, and reserved slots for future classification and suspicious-region localization.
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-teal-600/35 bg-teal-50/70 dark:border-teal-400/35 dark:bg-teal-500/10 px-4 py-1.5 text-xs font-semibold text-teal-800 dark:text-teal-300">
            <span>Open Viewer</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/numerical-analysis')}
          className="group flex flex-col justify-between gap-5 rounded-2xl border border-slate-200/90 dark:border-[#182740] bg-white dark:bg-[#0A1220] p-6 text-left hover:border-sky-600/70 dark:hover:border-sky-400/60 transition-colors"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                PATHWAY B · 30D VECTOR
              </span>
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                Numerical Feature Validator
              </h2>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Typed 30-feature WDBC (digitized FNA) payload builder across 10 nuclear measurement groups × Mean, Std. Error, and Worst with client-side validation.
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-sky-600/35 bg-sky-50/70 dark:border-sky-400/35 dark:bg-sky-500/10 px-4 py-1.5 text-xs font-semibold text-sky-800 dark:text-sky-300">
            <span>Open 30-Feature Form</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
          </span>
        </button>
      </section>

      {/* 4. Compact Baseline Model Matrix + Quick Shortcuts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200/90 dark:border-[#182740] bg-white dark:bg-[#0A1220] overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 dark:border-[#182740] px-5 py-3.5">
            <h2 className="text-xs font-semibold tracking-wider text-slate-900 dark:text-slate-100 inline-flex items-center gap-2">
              <Cpu className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
              <span>WDBC 5-FOLD CV BASELINE MATRIX</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('/research')}
              className="rounded-full border border-slate-200 dark:border-[#233756] px-3 py-1 text-[11px] font-medium text-teal-700 hover:border-teal-500 dark:text-teal-300 transition-colors"
            >
              Compare Models
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/70 dark:border-[#182740] text-slate-500 dark:text-slate-400 font-mono-tabular text-[11px]">
                  <th className="px-5 py-2.5 font-medium">Estimator</th>
                  <th className="px-3 py-2.5 text-right font-medium">Acc</th>
                  <th className="px-3 py-2.5 text-right font-medium">Prec</th>
                  <th className="px-3 py-2.5 text-right font-medium">Rec</th>
                  <th className="px-3 py-2.5 text-right font-medium">F1</th>
                  <th className="px-5 py-2.5 text-right font-medium">ROC-AUC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-[#142033]">
                {BASELINE_CV_MODELS.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-[#101B2E]/60 transition-colors">
                    <td className="px-5 py-2.5 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {m.name}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tabular text-slate-600 dark:text-slate-300">
                      {formatMetric(m.accuracy)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tabular text-slate-600 dark:text-slate-300">
                      {formatMetric(m.precision)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tabular text-slate-600 dark:text-slate-300">
                      {formatMetric(m.recall)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tabular text-slate-600 dark:text-slate-300">
                      {formatMetric(m.f1Score)}
                    </td>
                    <td className="px-5 py-2.5 text-right font-mono-tabular font-semibold text-teal-700 dark:text-teal-400">
                      {formatMetric(m.rocAuc)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-200/90 dark:border-[#182740] bg-white dark:bg-[#0A1220] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold tracking-wider text-slate-900 dark:text-slate-100 inline-flex items-center gap-2">
              <Layers className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <span>ARCHITECTURE CONTRACTS</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Planned Python FastAPI endpoints isolating numerical cytology inference, dual-task imaging, and grounded RAG retrieval.
            </p>
            <ul className="space-y-1.5 pt-1 font-mono-tabular text-[11px] text-slate-700 dark:text-slate-300">
              <li className="flex items-center justify-between border-b border-slate-200/60 dark:border-[#142033] pb-1.5">
                <span>POST /api/predict</span>
                <span className="text-teal-700 dark:text-teal-400">sklearn</span>
              </li>
              <li className="flex items-center justify-between border-b border-slate-200/60 dark:border-[#142033] pb-1.5">
                <span>POST /api/analyze-image</span>
                <span className="text-sky-700 dark:text-sky-400">PyTorch</span>
              </li>
              <li className="flex items-center justify-between">
                <span>POST /api/rag/query</span>
                <span className="text-slate-500">Vector RAG</span>
              </li>
            </ul>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/methodology')}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-300 dark:border-[#233756] px-4 py-1.5 text-xs font-medium text-slate-700 hover:border-teal-500 hover:text-teal-700 dark:text-slate-200 dark:hover:text-teal-300 transition-colors"
          >
            <span>Inspect System Blueprint</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 5. Compact Verified Analytics Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5">
          <DatasetCompositionChart theme={theme} />
        </div>
        <div className="lg:col-span-7">
          <ModelCvChart theme={theme} />
        </div>
      </section>

      <ResearchDisclaimer compact />
    </div>
  );
}
