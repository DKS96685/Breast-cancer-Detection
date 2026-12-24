import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { WORKFLOW_STAGES } from '@/src/lib/data/platform';
import type { RoutePath } from '@/src/types/research';
import { cn } from '@/src/lib/utils/cn';
import { StatusLabel } from '@/src/components/shared/StatusLabel';

interface ResearchWorkflowStripProps {
  onNavigate: (route: RoutePath) => void;
}

export function ResearchWorkflowStrip({ onNavigate }: ResearchWorkflowStripProps) {
  const [activeId, setActiveId] = useState<string>(WORKFLOW_STAGES[0].id);
  const active = WORKFLOW_STAGES.find((s) => s.id === activeId) ?? WORKFLOW_STAGES[0];

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] overflow-hidden">
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 divide-y sm:divide-y-0 divide-x divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800">
        {WORKFLOW_STAGES.map((stage) => {
          const isSelected = stage.id === activeId;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setActiveId(stage.id)}
              aria-pressed={isSelected}
              className={cn(
                'flex flex-col items-start gap-2 px-4 py-4 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500/60',
                isSelected
                  ? 'bg-teal-50/80 dark:bg-teal-500/10'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/40',
              )}
            >
              <span className="font-mono-tabular text-[11px] font-medium text-teal-700 dark:text-teal-400">
                {stage.stepNumber}
              </span>
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                {stage.shortTitle}
              </span>
              <StatusLabel status={stage.status} className="text-[11px]" />
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono-tabular">Stage {active.stepNumber}</span>
            <span aria-hidden="true">·</span>
            <span>{active.deliverable}</span>
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
            {active.title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {active.description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate(active.route)}
          className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60"
        >
          <span>Open {active.shortTitle} module</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
