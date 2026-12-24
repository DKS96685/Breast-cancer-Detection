import { ArrowRight } from 'lucide-react';
import type { RoutePath } from '@/src/types/research';
import { NumericalAnalysisPanel } from '@/src/components/workspace/NumericalAnalysisPanel';
import { ResearchDisclaimer } from '@/src/components/shared/ResearchDisclaimer';

interface NumericalAnalysisViewProps {
  onNavigate?: (route: RoutePath) => void;
}

export function NumericalAnalysisView({ onNavigate }: NumericalAnalysisViewProps) {
  return (
    <div className="space-y-6 pb-4">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1 max-w-2xl">
          <p className="text-[11px] font-semibold tracking-wider text-teal-700 dark:text-teal-400">
            PATHWAY B · DIGITIZED FNA CYTOLOGY
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
            Numerical Feature Analysis
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Structured 30-feature Wisconsin Diagnostic Breast Cancer (WDBC) input interface organized across 10 biological nuclear measurement groups.
          </p>
        </div>

        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('/research')}
            className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400 whitespace-nowrap shrink-0"
          >
            <span>View CV benchmarks</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </section>

      <NumericalAnalysisPanel />

      <ResearchDisclaimer compact />
    </div>
  );
}
