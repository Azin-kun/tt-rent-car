import { ClipboardCheck, CornerDownLeft, Wallet, Wrench, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardBody, CardHeader, EmptyState } from '@/components/ui';
import { repo } from '@/data/repo';
import { useFormat } from '@/lib/format';
import type { Reminder, ReminderType } from '@/types';

const ICONS: Record<ReminderType, LucideIcon> = {
  maintenance: Wrench,
  return: CornerDownLeft,
  payment: Wallet,
  inspection: ClipboardCheck,
};

export function RemindersCard({ items }: { items: Reminder[] }) {
  const { t } = useTranslation(['dashboard', 'common']);
  const f = useFormat();
  const units = repo.units.useAll();

  return (
    <Card>
      <CardHeader title={t('dashboard:section.reminders')} />
      <CardBody className="pt-3">
        {items.length === 0 ? (
          <EmptyState title={t('dashboard:reminders.empty')} description="" />
        ) : (
          <ul className="flex flex-col gap-2.5">
            {items.map((reminder) => {
              const Icon = ICONS[reminder.type];
              const unitName = units.find((unit) => unit.id === reminder.unitId)?.name ?? '—';

              return (
                <li
                  key={reminder.id}
                  className="flex items-start gap-3 rounded-md border border-border bg-gold-50 p-3"
                >
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-surface text-gold-900">
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-body-sm text-ink">
                      {t(`common:reminder.${reminder.type}`, { unit: unitName })}
                    </p>
                    <p className="num mt-0.5 text-caption text-muted">
                      {f.date(reminder.date, 'weekday')}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}
