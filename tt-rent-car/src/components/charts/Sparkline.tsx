import { useMemo } from 'react';
import { CHART_SERIES, LINE_WIDTH } from './chartTheme';

export interface SparklineProps {
  values: number[];
  seriesIndex?: number;
  width?: number;
  height?: number;
}

/**
 * Garis mungil tanpa sumbu untuk di dalam kartu KPI.
 *
 * Ditulis sebagai SVG langsung, bukan lewat Recharts: `StatCard` dipakai di
 * layar yang tidak punya chart lain (Payments), dan menariknya lewat Recharts
 * berarti memuat ~400 KB hanya untuk garis 72×28.
 *
 * Sengaja tanpa tooltip dan `aria-hidden`: angka utamanya sudah tertulis besar
 * di kartu, jadi grafik ini dekoratif — target sentuh 28px juga tidak layak.
 */
export function Sparkline({ values, seriesIndex = 0, width = 72, height = 28 }: SparklineProps) {
  const points = useMemo(() => {
    if (values.length < 2) return '';

    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const inset = LINE_WIDTH / 2;
    const usableHeight = height - LINE_WIDTH;

    return values
      .map((value, index) => {
        const x = (index / (values.length - 1)) * width;
        const y = inset + (1 - (value - min) / span) * usableHeight;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [values, width, height]);

  if (!points) return null;

  return (
    <svg
      aria-hidden="true"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
    >
      <polyline
        points={points}
        fill="none"
        stroke={CHART_SERIES[seriesIndex]}
        strokeWidth={LINE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
