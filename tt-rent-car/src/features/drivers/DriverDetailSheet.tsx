import { useState } from 'react';
import { Clock, MessageCircle, Pencil, Star, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar, Badge, Button, Sheet, useToast } from '@/components/ui';
import { StatCard } from '@/components/data/StatCard';
import { repo } from '@/data/repo';
import { useFormat } from '@/lib/format';
import { getStatusStyle } from '@/lib/status';
import type { Driver } from '@/types';

export interface DriverDetailSheetProps {
  driver: Driver | null;
  onClose: () => void;
  onEdit: (driver: Driver) => void;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border py-2.5 last:border-0">
      <dt className="shrink-0 text-body-sm text-muted">{label}</dt>
      <dd className="min-w-0 flex-1 text-right text-body-sm text-ink">{value}</dd>
    </div>
  );
}

export function DriverDetailSheet({ driver, onClose, onEdit }: DriverDetailSheetProps) {
  const { t } = useTranslation(['drivers', 'common']);
  const f = useFormat();
  const toast = useToast();
  const clients = repo.clients.useAll();
  const units = repo.units.useAll();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!driver) return null;

  return (
    <>
    <Sheet
      open={!confirmOpen}
      onClose={onClose}
      title={t('drivers:detail.title')}
      snapPoints={[72, 94]}
      footer={
        <div className="flex gap-3">
          <Button variant="danger" fullWidth icon={Trash2} onClick={() => setConfirmOpen(true)}>
            {t('common:action.delete')}
          </Button>
          <Button fullWidth icon={Pencil} onClick={() => onEdit(driver)}>
            {t('common:action.edit')}
          </Button>
        </div>
      }
    >
      <div className="flex items-center gap-3">
        <Avatar name={driver.name} size="lg" status={getStatusStyle(driver.status).tone} />
        <div className="min-w-0">
          <p className="truncate text-h2 text-ink">{driver.name}</p>
          <Badge status={driver.status} className="mt-1" />
        </div>
      </div>

      <Button
        className="mt-3"
        fullWidth
        variant="secondary"
        icon={MessageCircle}
        onClick={() => toast.show(t('drivers:detail.message'), 'attention')}
      >
        {t('drivers:detail.message')}
      </Button>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <StatCard
          icon={Clock}
          label={t('drivers:detail.workHours')}
          value={t('drivers:detail.hoursValue', { count: driver.workHours })}
        />
        <StatCard
          icon={Star}
          label={t('drivers:detail.performance')}
          value={t('drivers:detail.ratingValue', { value: f.number(driver.performance) })}
          seriesIndex={1}
        />
      </div>

      <dl className="mt-4">
        <Field label={t('drivers:detail.email')} value={driver.email} />
        <Field label={t('drivers:detail.phone')} value={driver.phone} />
        <Field label={t('drivers:detail.address')} value={driver.address} />
      </dl>

      <section className="mt-4">
        <h3 className="mb-2 text-caption uppercase text-muted">{t('drivers:detail.schedule')}</h3>

        {driver.schedule.length === 0 ? (
          <p className="text-body-sm text-muted">{t('drivers:detail.scheduleEmpty')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {driver.schedule.map((slot, index) => (
              <li
                key={`${slot.date}-${index}`}
                className="flex items-start gap-3 rounded-md border border-border bg-surface p-2.5"
              >
                <span className="num w-12 shrink-0 text-body-sm font-semibold text-ink">
                  {slot.time}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-sm text-ink">
                    {clients.find((client) => client.id === slot.clientId)?.name ?? '—'}
                  </p>
                  <p className="truncate text-caption text-muted">
                    {units.find((unit) => unit.id === slot.unitId)?.name ?? '—'}
                  </p>
                </div>
                <span className="num shrink-0 text-caption text-muted">
                  {f.date(slot.date, 'short')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Sheet>

    <Sheet
      open={confirmOpen}
      onClose={() => setConfirmOpen(false)}
      title={t('drivers:deleteConfirm.title')}
      snapPoints={[40]}
      footer={
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={() => setConfirmOpen(false)}>
            {t('common:action.cancel')}
          </Button>
          <Button
            variant="danger"
            fullWidth
            icon={Trash2}
            onClick={() => {
              repo.drivers.remove(driver.id);
              toast.show(t('drivers:form.deleted', { name: driver.name }), 'critical');
              setConfirmOpen(false);
              onClose();
            }}
          >
            {t('common:action.delete')}
          </Button>
        </div>
      }
    >
      <p className="text-body text-ink">{driver.name}</p>
      <p className="mt-1 text-body-sm text-muted">{t('drivers:deleteConfirm.warning')}</p>
    </Sheet>
    </>
  );
}
