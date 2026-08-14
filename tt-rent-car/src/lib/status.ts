import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  MinusCircle,
  type LucideIcon,
} from 'lucide-react';

/**
 * Satu-satunya sumber pemetaan status -> warna + ikon (blueprint.md §3.4).
 * Komponen tidak boleh menulis `if (status === 'paid') ...` sendiri.
 *
 * Setiap nada wajib punya ikon: status tidak boleh dibedakan hanya lewat warna.
 */

export type StatusTone = 'positive' | 'attention' | 'critical' | 'neutral' | 'active';

export type StatusKey =
  | 'available'
  | 'unavailable'
  | 'maintenance'
  | 'upcoming'
  | 'ongoing'
  | 'returned'
  | 'cancelled'
  | 'paid'
  | 'pending'
  | 'overdue'
  | 'completed'
  | 'awaiting'
  | 'onDuty'
  | 'sickLeave'
  | 'halfDayLeave'
  | 'off'
  | 'onTrip';

interface ToneStyle {
  /** Class untuk badge/pill utuh. */
  className: string;
  /** Class warna teks saja — untuk ikon atau angka lepas. */
  textClassName: string;
  /** Warna titik penanda. */
  dotClassName: string;
  icon: LucideIcon;
}

export const STATUS_TONES: Record<StatusTone, ToneStyle> = {
  positive: {
    className: 'bg-graphite-900 text-white',
    textClassName: 'text-graphite-900',
    dotClassName: 'bg-graphite-900',
    icon: CheckCircle2,
  },
  attention: {
    className: 'bg-gold-100 text-gold-900',
    textClassName: 'text-gold-900',
    dotClassName: 'bg-gold-500',
    icon: Clock,
  },
  critical: {
    className: 'bg-maroon-50 text-maroon-700',
    textClassName: 'text-maroon-700',
    dotClassName: 'bg-maroon-700',
    icon: AlertCircle,
  },
  neutral: {
    className: 'bg-slate-100 text-slate-700',
    textClassName: 'text-slate-700',
    dotClassName: 'bg-slate-400',
    icon: MinusCircle,
  },
  active: {
    className: 'bg-maroon-700 text-white',
    textClassName: 'text-maroon-700',
    dotClassName: 'bg-maroon-700',
    icon: Activity,
  },
};

const STATUS_TONE_MAP: Record<StatusKey, StatusTone> = {
  available: 'positive',
  completed: 'positive',
  returned: 'positive',
  onDuty: 'positive',
  paid: 'positive',

  maintenance: 'attention',
  pending: 'attention',
  awaiting: 'attention',
  halfDayLeave: 'attention',
  upcoming: 'attention',

  overdue: 'critical',
  cancelled: 'critical',
  sickLeave: 'critical',

  unavailable: 'neutral',
  off: 'neutral',

  ongoing: 'active',
  onTrip: 'active',
};

export interface StatusStyle extends ToneStyle {
  tone: StatusTone;
  /** Kunci i18n di namespace `common`. */
  i18nKey: `status.${StatusKey}`;
}

export function getStatusStyle(status: StatusKey): StatusStyle {
  const tone = STATUS_TONE_MAP[status];
  return { tone, ...STATUS_TONES[tone], i18nKey: `status.${status}` };
}

export const ALL_STATUS_KEYS = Object.keys(STATUS_TONE_MAP) as StatusKey[];
