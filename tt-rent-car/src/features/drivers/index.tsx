import { useMemo, useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar, Badge, Chip, EmptyState, Input } from '@/components/ui';
import { repo } from '@/data/repo';
import { getStatusStyle } from '@/lib/status';
import type { Driver, DriverStatus } from '@/types';
import { Fab } from '@/components/layout/Fab';
import { DriverDetailSheet } from './DriverDetailSheet';
import { DriverFormSheet } from './DriverFormSheet';

const STATUS_CHIPS: ('all' | DriverStatus)[] = [
  'all',
  'onDuty',
  'sickLeave',
  'halfDayLeave',
  'off',
];

export function DriversPage() {
  const { t } = useTranslation(['drivers', 'common']);
  const drivers = repo.drivers.useAll();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | DriverStatus>('all');
  const [selected, setSelected] = useState<Driver | null>(null);
  const [editing, setEditing] = useState<Driver | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const openForm = (driver: Driver | null) => {
    setEditing(driver);
    setSelected(null);
    setFormOpen(true);
  };

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();

    const filtered = drivers.filter((driver) => {
      if (status !== 'all' && driver.status !== status) return false;
      if (!needle) return true;
      return (
        driver.name.toLowerCase().includes(needle) ||
        driver.phone.toLowerCase().includes(needle)
      );
    });

    return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  }, [drivers, query, status]);

  return (
    <>
      <Input
        icon={Search}
        placeholder={t('drivers:searchPlaceholder')}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      <div className="scroll-x -mx-4 flex gap-2 px-4">
        {STATUS_CHIPS.map((key) => (
          <Chip
            key={key}
            selected={status === key}
            onClick={() => setStatus(key)}
            count={
              key === 'all'
                ? drivers.length
                : drivers.filter((driver) => driver.status === key).length
            }
          >
            {key === 'all' ? t('drivers:all') : t(`common:status.${key}`)}
          </Chip>
        ))}
      </div>

      <p className="num -mb-1 text-body-sm text-muted">
        {t('drivers:count', { count: visible.length })}
      </p>

      {visible.length === 0 ? (
        <EmptyState title={t('drivers:empty')} description={t('drivers:emptyHint')} />
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((driver) => (
            <li key={driver.id}>
              <button
                type="button"
                onClick={() => setSelected(driver)}
                className="flex w-full items-center gap-3 rounded-md border border-border bg-surface p-3 text-left hover:bg-gold-50"
              >
                <Avatar
                  name={driver.name}
                  size="md"
                  status={getStatusStyle(driver.status).tone}
                />

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body text-ink">{driver.name}</span>
                  <span className="num block truncate text-body-sm text-muted">
                    {driver.phone}
                  </span>
                  <Badge status={driver.status} className="mt-1" />
                </span>

                <ChevronRight size={17} className="shrink-0 text-muted" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Fab label={t('drivers:addDriver')} onClick={() => openForm(null)} />

      <DriverDetailSheet
        driver={selected}
        onClose={() => setSelected(null)}
        onEdit={openForm}
      />
      <DriverFormSheet
        open={formOpen}
        driver={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
      />
    </>
  );
}
