import type { ReactNode } from 'react';
import { cn } from '@/src/lib/utils/cn';

interface SectionHeaderProps {
  index?: string;
  kicker?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function SectionHeader({
  index,
  kicker,
  title,
  description,
  action,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="max-w-3xl space-y-2">
        {(index || kicker) && (
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400 tracking-wide">
            {index && <span className="font-mono-tabular text-teal-700 dark:text-teal-400">{index}.</span>}
            {index && kicker && <span aria-hidden="true" className="mx-2 text-slate-400 dark:text-slate-600">·</span>}
            {kicker && <span>{kicker}</span>}
          </p>
        )}
        <h2 className="text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
          {title}
        </h2>
        {description && (
          <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed max-w-[68ch]">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
