import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: ReactNode;
  /** Tampilkan persentase di kanan label. */
  showValue?: boolean;
  /** Kelas warna isian. Emas untuk data netral, maroon untuk penekanan. */
  barClassName?: string;
  /** Untuk warna yang datang dari seri chart (`var(--chart-n)`), bukan token Tailwind. */
  barStyle?: CSSProperties;
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  label,
  showValue = false,
  barClassName = 'bg-gold-400',
  barStyle,
  className,
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1;
  const percent = Math.min(100, Math.max(0, (value / safeMax) * 100));

  return (
    <div className={cn('w-full', className)}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-baseline justify-between gap-2">
          {label && <span className="truncate text-body-sm text-ink">{label}</span>}
          {showValue && (
            <span className="num shrink-0 text-body-sm font-medium text-muted">
              {Math.round(percent)}%
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className={cn('h-full rounded-full transition-[width] duration-500', barClassName)}
          style={{ width: `${percent}%`, ...barStyle }}
        />
      </div>
    </div>
  );
}
