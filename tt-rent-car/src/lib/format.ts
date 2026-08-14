import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { format, formatDistanceToNowStrict, isSameMonth, isSameYear, parseISO } from 'date-fns';
import { enUS, id as idLocale } from 'date-fns/locale';
import type { Language } from '@/i18n';

/**
 * Satu-satunya tempat memformat angka, uang, dan tanggal.
 * Jangan pernah menulis `Rp ${n}` atau `toLocaleString()` langsung di komponen
 * (blueprint aturan §8.3 dan §8.4).
 */

const INTL_LOCALE: Record<Language, string> = { id: 'id-ID', en: 'en-US' };
const DATE_FNS_LOCALE = { id: idLocale, en: enUS };

/** Rupiah tanpa desimal: `Rp 350.000` (id) / `IDR 350,000` (en). */
export function formatCurrency(value: number, language: Language = 'id'): string {
  return new Intl.NumberFormat(INTL_LOCALE[language], {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

/** Versi ringkas untuk kartu KPI: `Rp 12,4 jt` / `IDR 12.4M`. */
export function formatCurrencyCompact(value: number, language: Language = 'id'): string {
  return new Intl.NumberFormat(INTL_LOCALE[language], {
    style: 'currency',
    currency: 'IDR',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatNumber(value: number, language: Language = 'id'): string {
  return new Intl.NumberFormat(INTL_LOCALE[language]).format(value);
}

export function formatPercent(value: number, language: Language = 'id'): string {
  return new Intl.NumberFormat(INTL_LOCALE[language], {
    style: 'percent',
    maximumFractionDigits: 1,
  }).format(value / 100);
}

export type DateStyle = 'short' | 'medium' | 'long' | 'weekday' | 'time' | 'monthShort';

const DATE_PATTERN: Record<DateStyle, string> = {
  short: 'd MMM',
  medium: 'd MMM yyyy',
  long: 'd MMMM yyyy',
  weekday: 'EEE, d MMM',
  time: 'HH:mm',
  monthShort: 'MMM',
};

export function formatDate(
  iso: string,
  language: Language = 'id',
  style: DateStyle = 'medium',
): string {
  return format(parseISO(iso), DATE_PATTERN[style], { locale: DATE_FNS_LOCALE[language] });
}

/** `1 – 8 Agu 2026`, membuang bagian yang berulang antara dua tanggal. */
export function formatDateRange(
  startIso: string,
  endIso: string,
  language: Language = 'id',
): string {
  const start = parseISO(startIso);
  const end = parseISO(endIso);
  const locale = DATE_FNS_LOCALE[language];

  if (isSameMonth(start, end) && isSameYear(start, end)) {
    return `${format(start, 'd', { locale })} – ${format(end, 'd MMM yyyy', { locale })}`;
  }
  if (isSameYear(start, end)) {
    return `${format(start, 'd MMM', { locale })} – ${format(end, 'd MMM yyyy', { locale })}`;
  }
  return `${format(start, 'd MMM yyyy', { locale })} – ${format(end, 'd MMM yyyy', { locale })}`;
}

export function formatRelative(iso: string, language: Language = 'id'): string {
  return formatDistanceToNowStrict(parseISO(iso), {
    addSuffix: true,
    locale: DATE_FNS_LOCALE[language],
  });
}

/** `Agustus 2026` / `August 2026` — judul periode di kalender. */
export function formatMonthYear(iso: string, language: Language = 'id'): string {
  return format(parseISO(iso), 'MMMM yyyy', { locale: DATE_FNS_LOCALE[language] });
}

/** Nama bulan dari indeks 0–11 — data hanya menyimpan indeksnya. */
export function formatMonth(
  monthIndex: number,
  language: Language = 'id',
  style: 'short' | 'long' = 'short',
): string {
  const date = new Date(2000, monthIndex, 1);
  return format(date, style === 'short' ? 'MMM' : 'MMMM', {
    locale: DATE_FNS_LOCALE[language],
  });
}

export function formatKm(km: number, language: Language = 'id'): string {
  return `${formatNumber(km, language)} km`;
}

/** `12 j 39 m` (id) / `12h 39m` (en). */
export function formatDuration(minutes: number, language: Language = 'id'): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const [h, m] = language === 'id' ? ['j', 'm'] : ['h', 'm'];
  return hours > 0 ? `${hours}${h} ${rest}${m}` : `${rest}${m}`;
}

/**
 * Versi terikat bahasa aktif. Pakai ini di komponen supaya tidak perlu
 * mengoper `language` di setiap pemanggilan.
 */
export function useFormat() {
  const { i18n } = useTranslation();
  const language = (i18n.resolvedLanguage ?? 'id') as Language;

  return useMemo(
    () => ({
      language,
      currency: (value: number) => formatCurrency(value, language),
      currencyCompact: (value: number) => formatCurrencyCompact(value, language),
      number: (value: number) => formatNumber(value, language),
      percent: (value: number) => formatPercent(value, language),
      date: (iso: string, style?: DateStyle) => formatDate(iso, language, style),
      dateRange: (startIso: string, endIso: string) => formatDateRange(startIso, endIso, language),
      relative: (iso: string) => formatRelative(iso, language),
      month: (monthIndex: number, style?: 'short' | 'long') =>
        formatMonth(monthIndex, language, style),
      monthYear: (iso: string) => formatMonthYear(iso, language),
      km: (value: number) => formatKm(value, language),
      duration: (minutes: number) => formatDuration(minutes, language),
    }),
    [language],
  );
}
