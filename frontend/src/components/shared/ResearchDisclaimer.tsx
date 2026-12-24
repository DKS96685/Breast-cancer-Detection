import { ShieldAlert } from 'lucide-react';
import { PLATFORM_META } from '@/src/lib/data/platform';
import { cn } from '@/src/lib/utils/cn';

interface ResearchDisclaimerProps {
  compact?: boolean;
  className?: string;
}

export function ResearchDisclaimer({ compact = false, className }: ResearchDisclaimerProps) {
  return (
    <aside
      role="note"
      aria-label="Research disclaimer"
      className={cn(
        'rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-[#0C1525]',
        compact ? 'px-4 py-3.5' : 'p-5 sm:p-6',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <ShieldAlert
          className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            {PLATFORM_META.disclaimerTitle}
          </p>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 max-w-[85ch]">
            {PLATFORM_META.disclaimerBody}
          </p>
        </div>
      </div>
    </aside>
  );
}
