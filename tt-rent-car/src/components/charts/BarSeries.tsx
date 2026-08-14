import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartTooltip } from './ChartTooltip';
import { AXIS_PROPS, BAR_RADIUS, CHART_SERIES, GRID_STROKE, useReducedMotion } from './chartTheme';

export interface BarSeriesPoint {
  label: string;
  value: number;
}

export interface BarSeriesProps {
  data: BarSeriesPoint[];
  formatValue: (value: number) => string;
  formatAxis?: (value: number) => string;
  ariaLabel: string;
  /** Batang yang disorot maroon; sisanya graphite. */
  highlightIndex?: number;
  height?: number;
}

/**
 * Satu seri batang dengan satu batang disorot. Sorotan adalah keadaan, bukan
 * identitas — jadi tidak butuh legenda, dan tooltip menyebut nilainya.
 */
export function BarSeries({
  data,
  formatValue,
  formatAxis,
  ariaLabel,
  highlightIndex,
  height = 200,
}: BarSeriesProps) {
  const reducedMotion = useReducedMotion();

  return (
    <div role="img" aria-label={ariaLabel} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -12 }} barCategoryGap="28%">
          <CartesianGrid stroke={GRID_STROKE} vertical={false} />
          <XAxis dataKey="label" {...AXIS_PROPS} />
          <YAxis {...AXIS_PROPS} tickFormatter={formatAxis} width={44} />

          <Tooltip
            cursor={{ fill: 'var(--color-gold-50)' }}
            content={<ChartTooltip formatValue={formatValue} hideName />}
          />

          <Bar dataKey="value" radius={BAR_RADIUS} isAnimationActive={!reducedMotion}>
            {data.map((point, index) => (
              <Cell
                key={point.label}
                fill={index === highlightIndex ? CHART_SERIES[0] : CHART_SERIES[2]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
