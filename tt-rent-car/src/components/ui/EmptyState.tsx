import type { ReactNode } from 'react';
import { Inbox, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';

export interface EmptyStateProps {
  icon?: LucideIcon;
  title?: ReactNode;
  description?: ReactNode;
  /** Tombol ajakan, mis. "Tambah Unit". */
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-lg border border-dashed border-border-strong',
        'bg-surface px-6 py-10 text-center',
        className,
      )}
    >
      <span className="mb-3 inline-flex size-12 items-center justify-center rounded-full bg-gold-100 text-gold-900">
        <Icon size={22} aria-hidden="true" />
      </span>
      <p className="text-h3 text-ink">{title ?? t('state.empty')}</p>
      <p className="mt-1 max-w-xs text-body-sm text-muted">
        {description ?? t('state.emptyHint')}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export interface ErrorStateProps {
  description?: ReactNode;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({ description, onRetry, className }: ErrorStateProps) {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-lg border border-maroon-200 bg-maroon-50',
        'px-6 py-8 text-center',
        className,
      )}
      role="alert"
    >
      <p className="text-h3 text-maroon-700">{t('state.error')}</p>
      {description && <p className="mt-1 text-body-sm text-maroon-900">{description}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="tap mt-3 rounded-md border border-maroon-300 px-4 text-body-sm font-medium text-maroon-700 hover:bg-maroon-100"
        >
          {t('state.retry')}
        </button>
      )}
    </div>
  );
}
