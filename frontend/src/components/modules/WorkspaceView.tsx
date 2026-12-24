import { useState } from 'react';
import { ScanEye, SlidersHorizontal } from 'lucide-react';
import { MammographyViewerPanel } from '@/src/components/workspace/MammographyViewerPanel';
import { NumericalAnalysisPanel } from '@/src/components/workspace/NumericalAnalysisPanel';
import { ResearchDisclaimer } from '@/src/components/shared/ResearchDisclaimer';
import { cn } from '@/src/lib/utils/cn';

type PathwayKey = 'mammography' | 'numerical';

export function WorkspaceView() {
  const [pathway, setPathway] = useState<PathwayKey>('mammography');

  return (
    <div className="space-y-6 pb-4">
      {/* Compact Workspace Header & Pathway Selector */}
      <section className="space-y-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold tracking-wider text-teal-700 dark:text-teal-400">
              DUAL-PATHWAY ANALYSIS WORKSPACE
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
              New Analysis
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Choose an input modality below. Mammography images and WDBC numerical FNA records run through strictly separate pipelines.
            </p>
          </div>
        </div>

        {/* Cylindrical Pathway Switcher */}
        <div
          role="tablist"
          aria-label="Analysis modality pathways"
          className="inline-flex w-full sm:w-auto flex-col sm:flex-row items-stretch sm:items-center gap-1 rounded-2xl sm:rounded-full border border-slate-200/90 dark:border-[#182740] bg-white dark:bg-[#0A1220] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={pathway === 'mammography'}
            onClick={() => setPathway('mammography')}
            className={cn(
              'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60',
              pathway === 'mammography'
                ? 'bg-gradient-to-r from-teal-700 to-cyan-700 text-white shadow-sm dark:from-teal-500 dark:to-sky-500 dark:text-slate-950'
                : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-[#101B2E]',
            )}
          >
            <ScanEye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Mammography Image Analysis</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={pathway === 'numerical'}
            onClick={() => setPathway('numerical')}
            className={cn(
              'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60',
              pathway === 'numerical'
                ? 'bg-gradient-to-r from-teal-700 to-cyan-700 text-white shadow-sm dark:from-teal-500 dark:to-sky-500 dark:text-slate-950'
                : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-[#101B2E]',
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Numerical Feature Analysis</span>
          </button>
        </div>
      </section>

      {/* Active Pathway Workspace */}
      <div role="tabpanel">
        {pathway === 'mammography' ? (
          <MammographyViewerPanel />
        ) : (
          <NumericalAnalysisPanel />
        )}
      </div>

      <ResearchDisclaimer compact />
    </div>
  );
}
