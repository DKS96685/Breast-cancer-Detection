import { useState } from 'react';
import { Microscope } from 'lucide-react';
import { cn } from '@/src/lib/utils/cn';

interface ScientificImageProps {
  src: string;
  alt: string;
  caption?: string;
  creditLabel?: string;
  aspectClassName?: string;
  className?: string;
  priority?: boolean;
  overlayChildren?: React.ReactNode;
}

export function ScientificImage({
  src,
  alt,
  caption,
  creditLabel,
  aspectClassName = 'aspect-[16/9]',
  className,
  priority = false,
  overlayChildren,
}: ScientificImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={cn('w-full', className)}>
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-900',
          aspectClassName,
        )}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-900 via-[#0c1a2e] to-slate-950 p-6 text-center">
            <Microscope className="h-8 w-8 text-teal-400/80" aria-hidden="true" />
            <p className="max-w-xs text-xs text-slate-300 leading-relaxed">{alt}</p>
          </div>
        )}
        {overlayChildren}
      </div>
      {(caption || creditLabel) && (
        <figcaption className="mt-2.5 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between text-xs text-slate-600 dark:text-slate-400">
          <span>{caption}</span>
          {creditLabel && (
            <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-500 shrink-0">
              {creditLabel}
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
}
