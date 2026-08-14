import { AlertCircle, CarFront, CheckCircle2, KeyRound, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardBody, CardHeader, EmptyState } from '@/components/ui';
import { repo } from '@/data/repo';
import { useFormat } from '@/lib/format';
import type { ActivityType } from '@/types';
import type { ActivityGroup } from './useDashboardData';

const ICONS: Record<ActivityType, LucideIcon> = {
  bookingCompleted: CheckCircle2,
  paymentPending: AlertCircle,
  rentalStarted: KeyRound,
  unitReturned: CarFront,
};

export function ActivityCard({ groups }: { groups: ActivityGroup[] }) {
  const { t } = useTranslation(['dashboard', 'common']);
  const f = useFormat();
  const units = repo.units.useAll();
  const clients = repo.clients.useAll();

  return (
    <Card>
      <CardHeader title={t('dashboard:section.activity')} />
      <CardBody className="pt-3">
        {groups.length === 0 ? (
          <EmptyState title={t('dashboard:activity.empty')} description="" />
        ) : (
          <div className="flex flex-col gap-4">
            {groups.map((group) => (
              <section key={group.labelKey || group.label}>
                <h3 className="mb-2 text-caption uppercase text-muted">
                  {group.labelKey ? t(`common:${group.labelKey}`) : group.label}
                </h3>

                <ul className="flex flex-col">
                  {group.items.map((activity, index) => {
                    const Icon = ICONS[activity.type];
                    const unitName = units.find((unit) => unit.id === activity.unitId)?.name ?? '—';
                    const clientName =
                      clients.find((client) => client.id === activity.clientId)?.name ?? '—';
                    const last = index === group.items.length - 1;

                    return (
                      <li key={activity.id} className="flex gap-3">
                        {/* Rel vertikal menyambungkan kejadian dalam satu hari. */}
                        <div className="flex flex-col items-center">
                          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-ink-soft">
                            <Icon size={15} aria-hidden="true" />
                          </span>
                          {!last && <span className="w-px flex-1 bg-border" aria-hidden="true" />}
                        </div>

                        <div className={last ? 'min-w-0 flex-1' : 'min-w-0 flex-1 pb-4'}>
                          <p className="text-body-sm text-ink">
                            {t(`common:activity.${activity.type}`, {
                              client: clientName,
                              unit: unitName,
                            })}
                          </p>
                          <p className="num mt-0.5 text-caption text-muted">
                            {f.date(activity.timestamp, 'time')}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
