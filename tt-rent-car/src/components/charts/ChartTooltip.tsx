import { cn } from '@/lib/cn';

export interface TooltipItem {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
}

export interface ChartTooltipProps {
  /** Diisi Recharts. */
  active?: boolean;
  payload?: TooltipItem[];
  label?: string | number;
  /** Format nilai — selalu lewat `useFormat()`, jangan `toLocaleString()`. */
  formatValue: (value: number) => string;
  formatLabel?: (label: string | number) => string;
  /** Sembunyikan nama seri saat cuma ada satu seri. */
  hideName?: boolean;
  className?: string;
}

/** Tooltip bergaya kartu — dipakai semua chart supaya konsisten. */
export function ChartTooltip({
  active,
  payload,
  label,
  formatValue,
  formatLabel,
  hideName = false,
  className,
}: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div
      className={cn(
        'pointer-events-none rounded-md border border-border bg-surface px-3 py-2 shadow-md',
        className,
      )}
    >
      {label !== undefined && (
        <p className="mb-1 text-caption uppercase text-muted">
          {formatLabel ? formatLabel(label) : label}
        </p>
      )}

      <ul className="flex flex-col gap-0.5">
        {payload.map((item, index) => (
          <li key={item.dataKey ?? index} className="flex items-center gap-2">
            {!hideName && (
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
            )}
            {!hideName && <span className="text-body-sm text-muted">{item.name}</span>}
            <span className="num ml-auto text-body-sm font-semibold text-ink">
              {typeof item.value === 'number' ? formatValue(Math.abs(item.value)) : item.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface ChartLegendItem {
  label: string;
  color: string;
  /** Nilai tampil di kanan — legenda sekaligus jadi tabel angka. */
  value?: string;
}

/**
 * Legenda wajib ada untuk 2 seri atau lebih: identitas tidak boleh
 * bergantung pada warna saja. Teksnya pakai warna tinta, bukan warna seri.
 */
export function ChartLegend({ items, className }: { items: ChartLegendItem[]; className?: string }) {
  return (
    <ul className={cn('flex flex-col gap-2', className)}>
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="min-w-0 flex-1 truncate text-body-sm text-ink">{item.label}</span>
          {item.value && (
            <span className="num shrink-0 text-body-sm font-medium text-ink">{item.value}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
