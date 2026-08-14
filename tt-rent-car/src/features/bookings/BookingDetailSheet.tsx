import { Ban, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge, Button, Sheet, useToast } from '@/components/ui';
import { repo } from '@/data/repo';
import { useFormat } from '@/lib/format';
import type { BookingDetailed } from '@/types';

export interface BookingDetailSheetProps {
  booking: BookingDetailed | null;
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

export function BookingDetailSheet({ booking, onClose }: BookingDetailSheetProps) {
  const { t } = useTranslation(['bookings', 'common']);
  const f = useFormat();
  const toast = useToast();

  if (!booking) return null;

  const canMarkPaid = booking.paymentStatus !== 'paid' && booking.status !== 'cancelled';
  const canCancel = booking.status !== 'cancelled' && booking.status !== 'returned';

  return (
    <Sheet
      open
      onClose={onClose}
      title={t('bookings:detail.title')}
      snapPoints={[62, 88]}
      footer={
        canMarkPaid || canCancel ? (
          <div className="flex gap-3">
            {canCancel && (
              <Button
                variant="danger"
                fullWidth
                icon={Ban}
                onClick={() => {
                  repo.bookings.update(booking.id, { status: 'cancelled' });
                  toast.show(t('bookings:detail.cancelledToast', { code: booking.code }), 'critical');
                  onClose();
                }}
              >
                {t('bookings:detail.cancelBooking')}
              </Button>
            )}
            {canMarkPaid && (
              <Button
                fullWidth
                icon={CheckCircle2}
                onClick={() => {
                  repo.bookings.update(booking.id, { paymentStatus: 'paid' });
                  toast.show(t('bookings:detail.paidToast', { code: booking.code }));
                  onClose();
                }}
              >
                {t('bookings:detail.markPaid')}
              </Button>
            )}
          </div>
        ) : undefined
      }
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="num text-caption uppercase text-muted">{booking.code}</span>
        <Badge status={booking.status} />
        <Badge status={booking.paymentStatus} />
      </div>

      <dl className="mt-3">
        <Field label={t('bookings:detail.client')} value={booking.client?.name ?? '—'} />
        <Field label={t('bookings:detail.unit')} value={booking.unit?.name ?? '—'} />
        <Field
          label={t('bookings:detail.driver')}
          value={booking.driver?.name ?? t('bookings:form.noDriver')}
        />
        <Field
          label={t('bookings:detail.period')}
          value={f.dateRange(booking.startDate, booking.endDate)}
        />
        <Field
          label={t('bookings:detail.duration')}
          value={t('bookings:detail.days', { count: booking.days })}
        />
        <Field label={t('bookings:detail.amount')} value={f.currency(booking.amount)} />
        <Field label={t('bookings:detail.bookedOn')} value={f.date(booking.bookingDate)} />
      </dl>
    </Sheet>
  );
}
