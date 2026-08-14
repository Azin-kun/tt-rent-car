import { useMemo, useState } from 'react';
import { ListFilter, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Button, Chip, EmptyState, Input } from '@/components/ui';
import { Fab } from '@/components/layout/Fab';
import { UnitCard } from '@/components/data/UnitCard';
import { repo } from '@/data/repo';
import type { UnitStatus } from '@/types';
import { UnitFilterSheet, type UnitFilterValue } from './UnitFilterSheet';
import { UnitFormSheet } from './UnitFormSheet';

const STATUS_CHIPS: ('all' | UnitStatus)[] = ['all', 'available', 'maintenance', 'unavailable'];

export function UnitsPage() {
  const { t } = useTranslation(['units', 'common']);
  const navigate = useNavigate();
  const units = repo.units.useAll();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | UnitStatus>('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [filter, setFilter] = useState<UnitFilterValue>({ types: [], sort: 'name' });

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();

    const filtered = units.filter((unit) => {
      if (status !== 'all' && unit.status !== status) return false;
      if (filter.types.length > 0 && !filter.types.includes(unit.type)) return false;
      if (!needle) return true;
      return (
        unit.name.toLowerCase().includes(needle) || unit.plate.toLowerCase().includes(needle)
      );
    });

    const sorters = {
      name: (a: typeof filtered[number], b: typeof filtered[number]) =>
        a.name.localeCompare(b.name),
      priceAsc: (a: typeof filtered[number], b: typeof filtered[number]) =>
        a.pricePerDay - b.pricePerDay,
      priceDesc: (a: typeof filtered[number], b: typeof filtered[number]) =>
        b.pricePerDay - a.pricePerDay,
    };

    return [...filtered].sort(sorters[filter.sort]);
  }, [units, query, status, filter]);

  const filterActive = filter.types.length > 0 || filter.sort !== 'name';

  return (
    <>
      <div className="flex items-end gap-2">
        <Input
          icon={Search}
          placeholder={t('units:searchPlaceholder')}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Button
          variant={filterActive ? 'primary' : 'secondary'}
          icon={ListFilter}
          onClick={() => setFilterOpen(true)}
          aria-label={t('common:action.filter')}
        >
          {filter.types.length > 0 ? String(filter.types.length) : ''}
        </Button>
      </div>

      <div className="scroll-x -mx-4 flex gap-2 px-4">
        {STATUS_CHIPS.map((key) => (
          <Chip
            key={key}
            selected={status === key}
            onClick={() => setStatus(key)}
            count={
              key === 'all'
                ? units.length
                : units.filter((unit) => unit.status === key).length
            }
          >
            {key === 'all' ? t('units:filter.all') : t(`common:status.${key}`)}
          </Chip>
        ))}
      </div>

      <p className="num -mb-1 text-body-sm text-muted">
        {t('units:count', { count: visible.length })}
      </p>

      {visible.length === 0 ? (
        <EmptyState title={t('units:empty')} description={t('units:emptyHint')} />
      ) : (
        <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">
          {visible.map((unit) => (
            <UnitCard
              key={unit.id}
              unit={unit}
              onSelect={() => void navigate(`/units/${unit.id}`)}
            />
          ))}
        </div>
      )}

      <Fab label={t('units:addUnit')} onClick={() => setFormOpen(true)} />

      <UnitFormSheet open={formOpen} onClose={() => setFormOpen(false)} />

      <UnitFilterSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        value={filter}
        onApply={setFilter}
      />
    </>
  );
}
