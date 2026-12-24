import { cn } from '@/src/lib/utils/cn';

interface ArogyaLogoMarkProps {
  className?: string;
  size?: number;
}

/**
 * Custom minimal biomedical-inspired AROGYA emblem:
 * concentric cellular lattice + hexagonal contour suggesting precision research imaging.
 */
export function ArogyaLogoMark({ className, size = 28 }: ArogyaLogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0 text-teal-600 dark:text-teal-400', className)}
    >
      <polygon
        points="18,2.5 31.4,10.2 31.4,25.8 18,33.5 4.6,25.8 4.6,10.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.45"
      />
      <circle cx="18" cy="18" r="8.2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="18" cy="18" r="2.7" fill="currentColor" />
      <line x1="18" y1="5.8" x2="18" y2="9.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="18" y1="26.2" x2="18" y2="30.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="7.8" y1="12.1" x2="11" y2="14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="25" y1="22" x2="28.2" y2="23.9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="28.2" y1="12.1" x2="25" y2="14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="11" y1="22" x2="7.8" y2="23.9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

interface ArogyaWordmarkProps {
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ArogyaWordmark({ subtitle, size = 'sm', className }: ArogyaWordmarkProps) {
  const markSize = size === 'lg' ? 38 : size === 'md' ? 30 : 26;
  const titleClass =
    size === 'lg'
      ? 'text-2xl tracking-[0.2em]'
      : size === 'md'
        ? 'text-base tracking-[0.16em]'
        : 'text-sm tracking-[0.16em]';

  return (
    <span className={cn('inline-flex items-center gap-2.5 min-w-0', className)}>
      <ArogyaLogoMark size={markSize} />
      <span className="min-w-0 leading-tight">
        <span
          className={cn(
            'block font-display font-bold text-slate-900 dark:text-slate-50 whitespace-nowrap',
            titleClass,
          )}
        >
          AROGYA
        </span>
        {subtitle && (
          <span className="block text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
