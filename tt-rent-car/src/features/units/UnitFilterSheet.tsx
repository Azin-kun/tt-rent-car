import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Chip, Select, Sheet } from '@/components/ui';
import type { UnitType } from '@/types';

export type UnitSortKey = 'name' | 'priceAsc' | 'priceDesc';

export const UNIT_TYPES: UnitType[] = ['mpv', 'suv', 'sedan', 'hatchback', 'pickup'];

export interface UnitFilterValue {
  types: UnitType[];
  sort: UnitSortKey;
}

export interface UnitFilterSheetProps {
  open: boolean;
  onClose: () => void;
  value: UnitFilterValue;
  onApply: (value: UnitFilterValue) => void;
}

/** Perubahan ditahan di draft dan baru diterapkan saat tombol ditekan. */
export function UnitFilterSheet({ open, onClose, value, onApply }: UnitFilterSheetProps) {
  const { t } = useTranslation(['units', 'common']);
  const [draft, setDraft] = useState(value);

  // Selaraskan ulang tiap kali sheet dibuka supaya draft lama tidak tertinggal.
  useEffect(() => {
    if (open) setDraft(value);
  }, [open, value]);

  const toggleType = (type: UnitType) =>
    setDraft((current) => ({
      ...current,
      types: current.types.includes(type)
        ? current.types.filter((item) => item !== type)
        : [...current.types, type],
    }));

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t('units:filter.title')}
      snapPoints={[55, 85]}
      footer={
        <div className="flex gap-3">
          <Button
            variant="secondary"
            fullWidth
            onClick={() => setDraft({ types: [], sort: 'name' })}
          >
            {t('units:filter.reset')}
          </Button>
          <Button
            fullWidth
            onClick={() => {
              onApply(draft);
              onClose();
            }}
          >
            {t('units:filter.apply')}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <section>
          <h3 className="mb-2 text-caption uppercase text-muted">{t('units:filter.type')}</h3>
          <div className="flex flex-wrap gap-2">
            <Chip
              selected={draft.types.length === 0}
              onClick={() => setDraft((current) => ({ ...current, types: [] }))}
            >
              {t('units:filter.all')}
            </Chip>
            {UNIT_TYPES.map((type) => (
              <Chip
                key={type}
                selected={draft.types.includes(type)}
                onClick={() => toggleType(type)}
              >
                {t(`common:unit.type.${type}`)}
              </Chip>
            ))}
          </div>
        </section>

        <Select
          label={t('units:filter.sort')}
          value={draft.sort}
          onChange={(event) =>
            setDraft((current) => ({ ...current, sort: event.target.value as UnitSortKey }))
          }
          options={(['name', 'priceAsc', 'priceDesc'] as UnitSortKey[]).map((key) => ({
            value: key,
            label: t(`units:sort.${key}`),
          }))}
        />
      </div>
    </Sheet>
  );
}
