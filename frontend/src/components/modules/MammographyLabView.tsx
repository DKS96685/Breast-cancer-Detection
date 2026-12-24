import { useState } from 'react';
import { MAMMOGRAPHY_WORKFLOW_STEPS } from '@/src/lib/data/mlAndRag';
import { MammographyViewerPanel } from '@/src/components/workspace/MammographyViewerPanel';
import { ResearchDisclaimer } from '@/src/components/shared/ResearchDisclaimer';
import { cn } from '@/src/lib/utils/cn';

export function MammographyLabView() {
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const activeStep = MAMMOGRAPHY_WORKFLOW_STEPS[activeStepIdx];

  return (
    <div className="space-y-8 pb-4">
      {/* Compact Workspace Header */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1 max-w-3xl">
          <p className="text-[11px] font-semibold tracking-wider text-teal-700 dark:text-teal-400">
            PATHWAY A · RADIOLOGY VIEWER
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
            Mammography Analysis
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Client-side viewer prepared for future dual-task PyTorch mammography classification and suspicious-region localization.
          </p>
        </div>
        <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
          Preview only · Not a diagnostic service
        </span>
      </section>

      {/* Primary Interactive Radiology Viewer */}
      <MammographyViewerPanel />

      {/* Compact Intended Pipeline Strip */}
      <section aria-label="Intended mammography workflow" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Intended Processing Pipeline (Future Backend)
          </h2>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Select a stage to inspect its planned role
          </span>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] overflow-hidden">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 divide-y lg:divide-y-0 divide-x divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800">
            {MAMMOGRAPHY_WORKFLOW_STEPS.map((item, idx) => {
              const isSelected = idx === activeStepIdx;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveStepIdx(idx)}
                  aria-pressed={isSelected}
                  className={cn(
                    'flex flex-col items-start gap-1 px-3.5 py-3 text-left transition-colors',
                    isSelected
                      ? 'bg-teal-50/80 dark:bg-teal-500/10'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40',
                  )}
                >
                  <span className="font-mono-tabular text-[10px] text-teal-700 dark:text-teal-400">
                    {item.step}
                  </span>
                  <span className="text-xs font-medium text-slate-900 dark:text-slate-100 leading-snug">
                    {item.stageType}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-start text-xs">
            <div className="md:col-span-7 space-y-1">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Step {activeStep.step} · {activeStep.title}
              </p>
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                {activeStep.description}
              </p>
            </div>
            <div className="md:col-span-5 space-y-1">
              <p className="font-semibold text-amber-700 dark:text-amber-400">
                Current state
              </p>
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                {activeStep.statusNote} ({activeStep.futureComponent})
              </p>
            </div>
          </div>
        </div>
      </section>

      <ResearchDisclaimer compact />
    </div>
  );
}
