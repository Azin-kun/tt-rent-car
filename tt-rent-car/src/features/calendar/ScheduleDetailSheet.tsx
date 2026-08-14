import { Car } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Badge, Button, Sheet } from '@/components/ui';
import { useFormat } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { CalendarEvent } from './useCalendarEvents';

export interface ScheduleDetailSheetProps {
  event: CalendarEvent | null;
  onClose: () => void;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border py-2.5 last:border-0">
      <dt className="shrink-0 text-body-sm text-muted">{label}</dt>
      <dd className="num min-w-0 truncate text-body-sm text-ink">{value}</dd>
    </div>
  );
}

export function ScheduleDetailSheet({ event, onClose }: ScheduleDetailSheetProps) {
  const { t } = useTranslation(['calendar', 'bookings', 'common']);
  const f = useFormat();
  const navigate = useNavigate();

  if (!event) return null;

  const { booking, kind } = event;

  return (
    <Sheet
      open
      onClose={onClose}
      title={t('calendar:detail.title')}
      snapPoints={[58, 85]}
      footer={
        booking.unit ? (
          <Button
            fullWidth
            icon={Car}
            onClick={() => {
              onClose();
              void navigate(`/units/${booking.unit?.id}`);
            }}
          >
            {t('calendar:detail.openUnit')}
          </Button>
        ) : undefined
      }
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={cn(
            'inline-flex items-center rounded-full px-2 py-0.5 text-caption font-medium',
            kind === 'pickup' ? 'bg-gold-100 text-gold-900' : 'bg-maroon-50 text-maroon-700',
          )}
        >
          {t(`calendar:event.${kind}`)}
        </span>
        <span className="num text-caption uppercase text-muted">{booking.code}</span>
        <Badge status={booking.status} />
        <Badge status={booking.paymentStatus} />
      </div>

      <dl className="mt-3">
        <Field label={t('calendar:detail.time')} value={event.time} />
        <Field label={t('calendar:detail.client')} value={booking.client?.name ?? '—'} />
        <Field label={t('calendar:detail.unit')} value={booking.unit?.name ?? '—'} />
        <Field
          label={t('calendar:detail.driver')}
          value={booking.driver?.name ?? t('bookings:form.noDriver')}
        />
        <Field
          label={t('calendar:detail.period')}
          value={f.dateRange(booking.startDate, booking.endDate)}
        />
        <Field label={t('calendar:detail.amount')} value={f.currency(booking.amount)} />
      </dl>
    </Sheet>
  );
}
