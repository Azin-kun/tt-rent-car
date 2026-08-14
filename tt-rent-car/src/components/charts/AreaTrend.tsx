import { useId } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartTooltip } from './ChartTooltip';
import {
  ACTIVE_DOT_RADIUS,
  AXIS_PROPS,
  CHART_SERIES,
  GRID_STROKE,
  LINE_WIDTH,
  useReducedMotion,
} from './chartTheme';

export interface AreaTrendPoint {
  label: string;
  value: number;
}

export interface AreaTrendProps {
  data: AreaTrendPoint[];
  /** Format nilai di tooltip. */
  formatValue: (value: number) => string;
  /** Format label sumbu Y — biasanya versi ringkas dari formatValue. */
  formatAxis?: (value: number) => string;
  /** Ringkasan untuk pembaca layar. */
  ariaLabel: string;
  seriesIndex?: number;
  height?: number;
  /** Perlebar untuk label mata uang — `Rp 60 jt` tidak muat di lebar bawaan. */
  yAxisWidth?: number;
  /**
   * Penjarangan label sumbu X. Bawaan Recharts membuang label yang bertabrakan
   * satu per satu, hasilnya lompatan tak beraturan (Jan, Mar, Apr, …, Okt, Des).
   * Isi `1` untuk 12 titik di layar sempit supaya jaraknya rata.
   */
  xAxisInterval?: number | 'preserveStartEnd';
}

/** Garis + area gradien, satu seri. Dipakai Earnings Summary dan aktivitas km. */
export function AreaTrend({
  data,
  formatValue,
  formatAxis,
  ariaLabel,
  seriesIndex = 0,
  height = 200,
  yAxisWidth = 62,
  xAxisInterval = 'preserveStartEnd',
}: AreaTrendProps) {
  const gradientId = useId();
  const reducedMotion = useReducedMotion();
  const color = CHART_SERIES[seriesIndex];

  return (
    <div role="img" aria-label={ariaLabel} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {/* Tanpa margin kiri negatif: label sumbu mata uang akan terpotong. */}
        <AreaChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.18} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid stroke={GRID_STROKE} vertical={false} />
          <XAxis dataKey="label" {...AXIS_PROPS} interval={xAxisInterval} />
          <YAxis {...AXIS_PROPS} tickFormatter={formatAxis} width={yAxisWidth} />

          <Tooltip
            cursor={{ stroke: GRID_STROKE, strokeWidth: 1 }}
            content={<ChartTooltip formatValue={formatValue} hideName />}
          />

          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={LINE_WIDTH}
            fill={`url(#${gradientId})`}
            dot={false}
            activeDot={{ r: ACTIVE_DOT_RADIUS, strokeWidth: 2, stroke: 'var(--color-surface)' }}
            isAnimationActive={!reducedMotion}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
