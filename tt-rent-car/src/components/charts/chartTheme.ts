import { useEffect, useState } from 'react';

/**
 * Konstanta bersama semua chart. Warna dibaca dari variabel CSS di theme.css —
 * jangan pernah menulis hex di komponen chart.
 *
 * Urutan seri sudah divalidasi (worst adjacent ΔE 16,7 normal / 16,2 deutan).
 * Kalau butuh seri ke-7: jangan bikin warna baru — gabungkan ke "Lainnya",
 * pecah jadi beberapa chart kecil, atau tambah pembeda selain warna.
 */
export const CHART_SERIES = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
  'var(--chart-6)',
] as const;

export const CHART_MUTED = 'var(--color-slate-300)';
export const GRID_STROKE = 'var(--color-border)';
export const AXIS_TICK = { fontSize: 11, fill: 'var(--color-muted)' } as const;

/** Sumbu dan grid harus mundur ke belakang, bukan bersaing dengan data. */
export const AXIS_PROPS = {
  tick: AXIS_TICK,
  tickLine: false,
  axisLine: false,
  tickMargin: 8,
} as const;

export const LINE_WIDTH = 2;
export const DOT_RADIUS = 4;
export const ACTIVE_DOT_RADIUS = 5;
/** Ujung batang membulat 4px, menempel ke garis nol. */
export const BAR_RADIUS: [number, number, number, number] = [4, 4, 0, 0];

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return reduced;
}
