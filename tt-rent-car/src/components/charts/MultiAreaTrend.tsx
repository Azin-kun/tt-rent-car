import { useId } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartLegend, ChartTooltip } from './ChartTooltip';
import {
  ACTIVE_DOT_RADIUS,
  AXIS_PROPS,
  CHART_SERIES,
  GRID_STROKE,
  LINE_WIDTH,
  useReducedMotion,
} from './chartTheme';

export interface AreaSeries {
  /** Nama field di setiap baris data. */
  key: string;
  name: string;
  /** Indeks warna di CHART_SERIES. */
  seriesIndex: number;
}

export interface MultiAreaTrendProps {
  /** Tiap baris wajib punya `label` plus satu field per seri. */
  data: Record<string, string | number>[];
  series: AreaSeries[];
  formatValue: (value: number) => string;
  formatAxis?: (value: number) => string;
  ariaLabel: string;
  height?: number;
  yAxisWidth?: number;
  xAxisInterval?: number | 'preserveStartEnd';
}

/**
 * Versi banyak seri dari `AreaTrend`. Legenda selalu ditampilkan — untuk dua
 * seri atau lebih, identitas tidak boleh bergantung pada warna saja.
 */
export function MultiAreaTrend({
  data,
  series,
  formatValue,
  formatAxis,
  ariaLabel,
  height = 220,
  yAxisWidth = 62,
  xAxisInterval = 'preserveStartEnd',
}: MultiAreaTrendProps) {
  const gradientPrefix = useId();
  const reducedMotion = useReducedMotion();

  return (
    <div>
      <ChartLegend
        className="mb-3 flex-row gap-4"
        items={series.map((entry) => ({
          label: entry.name,
          color: CHART_SERIES[entry.seriesIndex],
        }))}
      />

      <div role="img" aria-label={ariaLabel} style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
            <defs>
              {series.map((entry) => (
                <linearGradient
                  key={entry.key}
                  id={`${gradientPrefix}-${entry.key}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={CHART_SERIES[entry.seriesIndex]}
                    stopOpacity={0.16}
                  />
                  <stop
                    offset="100%"
                    stopColor={CHART_SERIES[entry.seriesIndex]}
                    stopOpacity={0}
                  />
                </linearGradient>
              ))}
            </defs>

            <CartesianGrid stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="label" {...AXIS_PROPS} interval={xAxisInterval} />
            <YAxis {...AXIS_PROPS} tickFormatter={formatAxis} width={yAxisWidth} />

            <Tooltip
              cursor={{ stroke: GRID_STROKE, strokeWidth: 1 }}
              content={<ChartTooltip formatValue={formatValue} />}
            />

            {series.map((entry) => (
              <Area
                key={entry.key}
                type="monotone"
                dataKey={entry.key}
                name={entry.name}
                stroke={CHART_SERIES[entry.seriesIndex]}
                strokeWidth={LINE_WIDTH}
                fill={`url(#${gradientPrefix}-${entry.key})`}
                dot={false}
                activeDot={{
                  r: ACTIVE_DOT_RADIUS,
                  strokeWidth: 2,
                  stroke: 'var(--color-surface)',
                }}
                isAnimationActive={!reducedMotion}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
