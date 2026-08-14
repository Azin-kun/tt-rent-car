import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartLegend, ChartTooltip } from './ChartTooltip';
import { AXIS_PROPS, CHART_SERIES, GRID_STROKE, useReducedMotion } from './chartTheme';

export interface DivergingPoint {
  label: string;
  /** Keduanya diisi angka positif — arah ke bawah diurus komponen. */
  positive: number;
  negative: number;
}

export interface DivergingBarsProps {
  data: DivergingPoint[];
  positiveName: string;
  negativeName: string;
  formatValue: (value: number) => string;
  formatAxis?: (value: number) => string;
  ariaLabel: string;
  height?: number;
}

/**
 * Batang dua arah dari garis nol — mis. booking selesai (atas) vs batal (bawah).
 * Dua seri, jadi legenda wajib ada.
 */
export function DivergingBars({
  data,
  positiveName,
  negativeName,
  formatValue,
  formatAxis,
  ariaLabel,
  height = 220,
}: DivergingBarsProps) {
  const reducedMotion = useReducedMotion();

  // Nilai bawah dibalik tandanya di sini, bukan di data sumber.
  const rows = useMemo(
    () => data.map((point) => ({ ...point, negative: -Math.abs(point.negative) })),
    [data],
  );

  const axisTick = (value: number) => (formatAxis ?? String)(Math.abs(value));

  return (
    <div>
      <ChartLegend
        className="mb-3 flex-row gap-4"
        items={[
          { label: positiveName, color: CHART_SERIES[0] },
          { label: negativeName, color: CHART_SERIES[2] },
        ]}
      />

      <div role="img" aria-label={ariaLabel} style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: 4, bottom: 0, left: -12 }} barCategoryGap="28%" stackOffset="sign">
            <CartesianGrid stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="label" {...AXIS_PROPS} />
            <YAxis {...AXIS_PROPS} tickFormatter={axisTick} width={44} />
            <ReferenceLine y={0} stroke={GRID_STROKE} strokeWidth={1} />

            <Tooltip
              cursor={{ fill: 'var(--color-gold-50)' }}
              content={<ChartTooltip formatValue={formatValue} />}
            />

            <Bar
              dataKey="positive"
              name={positiveName}
              stackId="diverging"
              fill={CHART_SERIES[0]}
              radius={[4, 4, 0, 0]}
              isAnimationActive={!reducedMotion}
            />
            <Bar
              dataKey="negative"
              name={negativeName}
              stackId="diverging"
              fill={CHART_SERIES[2]}
              radius={[0, 0, 4, 4]}
              isAnimationActive={!reducedMotion}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
