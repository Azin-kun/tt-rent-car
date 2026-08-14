import { addDays, addMinutes, startOfDay } from 'date-fns';

/**
 * PRNG deterministik (mulberry32) — data contoh harus sama di setiap
 * pemasangan baru supaya tangkapan layar dan pengujian bisa diandalkan.
 */
export function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Random = ReturnType<typeof createRandom>;

export function randomInt(random: Random, min: number, max: number): number {
  return Math.floor(random() * (max - min + 1)) + min;
}

export function pick<T>(random: Random, items: readonly T[]): T {
  return items[Math.floor(random() * items.length)];
}

/** Pilih dengan bobot: `[['paid', 6], ['pending', 3], ['overdue', 1]]`. */
export function pickWeighted<T>(random: Random, entries: readonly (readonly [T, number])[]): T {
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = random() * total;
  for (const [value, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return value;
  }
  return entries[entries.length - 1][0];
}

/** Tengah malam hari ini — jangkar semua tanggal contoh. */
export const TODAY = startOfDay(new Date());

export function isoDay(offsetDays: number): string {
  return addDays(TODAY, offsetDays).toISOString();
}

export function isoAt(offsetDays: number, hour: number, minute = 0): string {
  return addMinutes(addDays(TODAY, offsetDays), hour * 60 + minute).toISOString();
}

export function pad(value: number, length = 4): string {
  return String(value).padStart(length, '0');
}
