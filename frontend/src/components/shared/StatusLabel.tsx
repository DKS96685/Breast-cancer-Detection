import type { ModuleStatus } from '@/src/types/research';
import { cn } from '@/src/lib/utils/cn';

interface StatusLabelProps {
  status: ModuleStatus;
  className?: string;
}

const STATUS_META: Record<ModuleStatus, { label: string; glyph: string; tone: string }> = {
  completed: {
    label: 'Completed',
    glyph: '●',
    tone: 'text-teal-700 dark:text-teal-400',
  },
  'in-development': {
    label: 'In development',
    glyph: '◐',
    tone: 'text-amber-700 dark:text-amber-400',
  },
  planned: {
    label: 'Planned',
    glyph: '○',
    tone: 'text-slate-600 dark:text-slate-400',
  },
};

export function StatusLabel({ status, className }: StatusLabelProps) {
  const meta = STATUS_META[status];
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap', meta.tone, className)}>
      <span aria-hidden="true" className="text-[10px] leading-none">
        {meta.glyph}
      </span>
      <span>{meta.label}</span>
    </span>
  );
}
