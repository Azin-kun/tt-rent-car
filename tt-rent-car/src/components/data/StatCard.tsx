import { TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
// Impor langsung, bukan lewat barrel: barrel ikut menarik komponen berbasis
// Recharts, dan `StatCard` dipakai di layar yang tidak punya chart lain.
import { Sparkline } from '@/components/charts/Sparkline';
import { useFormat } from '@/lib/format';
import { cn } from '@/lib/cn';

export interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  /** Persen perubahan; tandanya menentukan arah panah dan warna. */
  delta?: number;
  /** Deret kecil di pojok kanan atas. */
  sparkline?: number[];
  seriesIndex?: number;
  className?: string;
}

/**
 * Kartu KPI. Dipakai Dashboard, Bookings, dan Payments.
 *
 * Arah delta ditandai panah, bukan warna saja — palet ini tidak punya hijau,
 * jadi warna sendirian tidak cukup membedakan naik dari turun.
 */
export function StatCard({
  label,
  value,
  icon: Icon,
  delta,
  sparkline,
  seriesIndex = 0,
  className,
}: StatCardProps) {
  const { t } = useTranslation('dashboard');
  const f = useFormat();

  const rising = (delta ?? 0) >= 0;
  const DeltaIcon = rising ? TrendingUp : TrendingDown;

  return (
    <div
      className={cn(
        'flex flex-col rounded-lg border border-border bg-surface p-3 shadow-md',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-gold-100 text-gold-900">
          <Icon size={16} aria-hidden="true" />
        </span>
        {sparkline && sparkline.length > 1 && (
          <Sparkline values={sparkline} seriesIndex={seriesIndex} width={56} height={24} />
        )}
      </div>

      <p className="mt-2.5 truncate text-body-sm text-muted">{label}</p>
      <p className="num mt-0.5 truncate text-h1 text-ink">{value}</p>

      {delta !== undefined && (
        <p
          className={cn(
            'mt-1.5 flex flex-wrap items-center gap-x-1 text-caption',
            rising ? 'text-graphite-900' : 'text-maroon-700',
          )}
        >
          <DeltaIcon size={13} aria-hidden="true" />
          <span className="num font-medium">{f.percent(Math.abs(delta))}</span>
          <span className="text-muted">{t('kpi.fromLastMonth')}</span>
        </p>
      )}
    </div>
  );
}
