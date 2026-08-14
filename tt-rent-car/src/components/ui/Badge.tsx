import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';
import { getStatusStyle, STATUS_TONES, type StatusKey, type StatusTone } from '@/lib/status';

export interface BadgeProps {
  /** Status domain — label, warna, dan ikon diambil dari lib/status.ts. */
  status?: StatusKey;
  /** Nada bebas untuk label non-status (mis. tipe mobil). Diabaikan kalau `status` diisi. */
  tone?: StatusTone;
  children?: ReactNode;
  size?: 'sm' | 'md';
  showIcon?: boolean;
  className?: string;
}

export function Badge({
  status,
  tone = 'neutral',
  children,
  size = 'sm',
  showIcon = true,
  className,
}: BadgeProps) {
  const { t } = useTranslation();

  const style = status ? getStatusStyle(status) : STATUS_TONES[tone];
  const Icon = style.icon;
  const label = status ? t(getStatusStyle(status).i18nKey) : children;

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-caption' : 'px-2.5 py-1 text-body-sm',
        style.className,
        className,
      )}
    >
      {showIcon && <Icon size={size === 'sm' ? 11 : 13} aria-hidden="true" />}
      {label}
    </span>
  );
}

/** Titik status kecil — untuk baris padat yang tidak muat badge penuh. */
export function StatusDot({ status, className }: { status: StatusKey; className?: string }) {
  const { t } = useTranslation();
  const style = getStatusStyle(status);

  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span className={cn('size-1.5 rounded-full', style.dotClassName)} aria-hidden="true" />
      <span className={cn('text-body-sm', style.textClassName)}>{t(style.i18nKey)}</span>
    </span>
  );
}
