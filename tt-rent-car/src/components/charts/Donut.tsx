import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ChartLegend, ChartTooltip } from './ChartTooltip';
import { CHART_SERIES, useReducedMotion } from './chartTheme';

export interface DonutSlice {
  label: string;
  value: number;
}

export interface DonutProps {
  data: DonutSlice[];
  formatValue: (value: number) => string;
  formatPercent: (value: number) => string;
  ariaLabel: string;
  /** Teks kecil di tengah cincin. */
  centerLabel?: string;
  centerValue?: string;
  size?: number;
}

/**
 * Cincin + legenda bernilai. Legenda sekaligus berfungsi sebagai tabel angka —
 * itu yang membuat slot warna berkontras rendah (emas, slate) tetap terbaca.
 *
 * Maksimal 6 irisan. Lebih dari itu gabungkan sisanya jadi "Lainnya":
 * warna ke-7 tidak ada, dan membuatnya akan merusak keterbacaan.
 */
export function Donut({
  data,
  formatValue,
  formatPercent,
  ariaLabel,
  centerLabel,
  centerValue,
  size = 180,
}: DonutProps) {
  const reducedMotion = useReducedMotion();
  const total = data.reduce((sum, slice) => sum + slice.value, 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative mx-auto" style={{ width: size, height: size }}>
        <div role="img" aria-label={ariaLabel} className="size-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="label"
                innerRadius="62%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
                paddingAngle={2}
                stroke="var(--color-surface)"
                strokeWidth={2}
                isAnimationActive={!reducedMotion}
              >
                {data.map((slice, index) => (
                  <Cell key={slice.label} fill={CHART_SERIES[index % CHART_SERIES.length]} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip formatValue={formatValue} />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {(centerLabel || centerValue) && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            {centerLabel && <p className="text-caption uppercase text-muted">{centerLabel}</p>}
            {centerValue && <p className="num text-h2 text-ink">{centerValue}</p>}
          </div>
        )}
      </div>

      <ChartLegend
        items={data.map((slice, index) => ({
          label: slice.label,
          color: CHART_SERIES[index % CHART_SERIES.length],
          value: `${formatPercent(total > 0 ? (slice.value / total) * 100 : 0)} · ${formatValue(slice.value)}`,
        }))}
      />
    </div>
  );
}
