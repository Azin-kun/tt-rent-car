import { Fuel, Settings2, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge, Button } from '@/components/ui';
import { useFormat } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { Unit } from '@/types';

export interface UnitCardProps {
  unit: Unit;
  onSelect?: () => void;
  className?: string;
}

function SpecChip({ icon: Icon, label }: { icon: typeof Fuel; label: string }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1 rounded-md bg-slate-50 px-2 py-1 text-caption text-ink-soft">
      <Icon size={13} className="shrink-0 text-muted" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </span>
  );
}

export function UnitCard({ unit, onSelect, className }: UnitCardProps) {
  const { t } = useTranslation(['units', 'common']);
  const f = useFormat();

  return (
    <article
      className={cn(
        'flex flex-col rounded-lg border border-border bg-surface p-3 shadow-md',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-h3 text-ink">{unit.name}</h3>
          <p className="truncate text-body-sm text-muted">{t(`common:unit.type.${unit.type}`)}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="num text-h3 text-maroon-700">{f.currency(unit.pricePerDay)}</p>
          <p className="text-caption text-muted">{t('common:unit.perDay')}</p>
        </div>
      </div>

      <div className="my-3 overflow-hidden rounded-md bg-slate-50">
        <img
          src={unit.images[0]}
          alt={t('units:detail.photoAlt', { name: unit.name })}
          loading="lazy"
          className="h-28 w-full object-contain"
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Badge status={unit.status} />
        {unit.status === 'available' && (
          <span className="num rounded-full bg-slate-100 px-2 py-0.5 text-caption text-slate-700">
            {t('common:unit.stock', { count: unit.stock })}
          </span>
        )}
        <span className="num ml-auto text-caption text-muted">{unit.plate}</span>
      </div>

      <div className="mt-2.5 grid grid-cols-3 gap-1.5">
        <SpecChip
          icon={Settings2}
          label={t(`common:unit.transmission.${unit.transmission}`)}
        />
        <SpecChip icon={Users} label={t('common:unit.seats', { count: unit.seats })} />
        <SpecChip icon={Fuel} label={t(`common:unit.fuel.${unit.fuel}`)} />
      </div>

      {onSelect && (
        <Button className="mt-3" fullWidth onClick={onSelect}>
          {t('common:action.select')}
        </Button>
      )}
    </article>
  );
}
