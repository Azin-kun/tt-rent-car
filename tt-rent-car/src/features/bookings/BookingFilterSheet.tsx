import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Chip, Select, Sheet } from '@/components/ui';
import { UNIT_TYPES } from '@/features/units/UnitFilterSheet';
import type { PaymentStatus, UnitType } from '@/types';

export type BookingSortKey = 'newest' | 'oldest' | 'amountDesc' | 'amountAsc';

const PAYMENT_STATUSES: PaymentStatus[] = ['paid', 'pending', 'overdue'];

export interface BookingFilterValue {
  types: UnitType[];
  payments: PaymentStatus[];
  sort: BookingSortKey;
}

export const EMPTY_BOOKING_FILTER: BookingFilterValue = {
  types: [],
  payments: [],
  sort: 'newest',
};

export interface BookingFilterSheetProps {
  open: boolean;
  onClose: () => void;
  value: BookingFilterValue;
  onApply: (value: BookingFilterValue) => void;
}

export function BookingFilterSheet({ open, onClose, value, onApply }: BookingFilterSheetProps) {
  const { t } = useTranslation(['bookings', 'common']);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    if (open) setDraft(value);
  }, [open, value]);

  const toggle = <T,>(list: T[], item: T): T[] =>
    list.includes(item) ? list.filter((entry) => entry !== item) : [...list, item];

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t('bookings:filter.title')}
      snapPoints={[62, 88]}
      footer={
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={() => setDraft(EMPTY_BOOKING_FILTER)}>
            {t('bookings:filter.reset')}
          </Button>
          <Button
            fullWidth
            onClick={() => {
              onApply(draft);
              onClose();
            }}
          >
            {t('bookings:filter.apply')}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <section>
          <h3 className="mb-2 text-caption uppercase text-muted">{t('bookings:filter.type')}</h3>
          <div className="flex flex-wrap gap-2">
            <Chip
              selected={draft.types.length === 0}
              onClick={() => setDraft((current) => ({ ...current, types: [] }))}
            >
              {t('bookings:filter.all')}
            </Chip>
            {UNIT_TYPES.map((type) => (
              <Chip
                key={type}
                selected={draft.types.includes(type)}
                onClick={() =>
                  setDraft((current) => ({ ...current, types: toggle(current.types, type) }))
                }
              >
                {t(`common:unit.type.${type}`)}
              </Chip>
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-2 text-caption uppercase text-muted">{t('bookings:filter.payment')}</h3>
          <div className="flex flex-wrap gap-2">
            <Chip
              selected={draft.payments.length === 0}
              onClick={() => setDraft((current) => ({ ...current, payments: [] }))}
            >
              {t('bookings:filter.all')}
            </Chip>
            {PAYMENT_STATUSES.map((payment) => (
              <Chip
                key={payment}
                selected={draft.payments.includes(payment)}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    payments: toggle(current.payments, payment),
                  }))
                }
              >
                {t(`common:status.${payment}`)}
              </Chip>
            ))}
          </div>
        </section>

        <Select
          label={t('bookings:filter.sort')}
          value={draft.sort}
          onChange={(event) =>
            setDraft((current) => ({ ...current, sort: event.target.value as BookingSortKey }))
          }
          options={(['newest', 'oldest', 'amountDesc', 'amountAsc'] as BookingSortKey[]).map(
            (key) => ({ value: key, label: t(`bookings:sort.${key}`) }),
          )}
        />
      </div>
    </Sheet>
  );
}
