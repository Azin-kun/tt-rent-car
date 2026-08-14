import { useState } from 'react';
import { Car, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { format, isWithinInterval, parseISO } from 'date-fns';
import { Button, Card, CardBody, CardHeader, Input, Select } from '@/components/ui';
import { repo } from '@/data/repo';
import type { UnitType } from '@/types';

const UNIT_TYPES: UnitType[] = ['mpv', 'suv', 'sedan', 'hatchback', 'pickup'];

interface CheckResult {
  available: number;
  total: number;
}

export function AvailabilityCard() {
  const { t } = useTranslation(['dashboard', 'common']);
  const units = repo.units.useAll();
  const bookings = repo.bookings.useAll();

  const [type, setType] = useState<'all' | UnitType>('all');
  const [date, setDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));
  const [time, setTime] = useState('10:00');
  const [result, setResult] = useState<CheckResult | null>(null);

  const check = () => {
    const target = parseISO(`${date}T${time}`);

    // Unit yang sedang atau akan dipakai pada tanggal itu dianggap terpakai satu stok.
    const busy = new Map<string, number>();
    for (const booking of bookings) {
      if (booking.status === 'cancelled') continue;
      const inRange = isWithinInterval(target, {
        start: parseISO(booking.startDate),
        end: parseISO(booking.endDate),
      });
      if (inRange) busy.set(booking.unitId, (busy.get(booking.unitId) ?? 0) + 1);
    }

    const pool = units.filter(
      (unit) => (type === 'all' || unit.type === type) && unit.status === 'available',
    );

    setResult({
      total: pool.reduce((sum, unit) => sum + unit.stock, 0),
      available: pool.reduce(
        (sum, unit) => sum + Math.max(0, unit.stock - (busy.get(unit.id) ?? 0)),
        0,
      ),
    });
  };

  return (
    <Card>
      <CardHeader title={t('dashboard:section.availability')} />
      <CardBody className="flex flex-col gap-3 pt-3">
        <Select
          label={t('dashboard:availability.carType')}
          icon={Car}
          value={type}
          onChange={(event) => {
            setType(event.target.value as 'all' | UnitType);
            setResult(null);
          }}
          options={[
            { value: 'all', label: t('dashboard:availability.anyType') },
            ...UNIT_TYPES.map((unitType) => ({
              value: unitType,
              label: t(`common:unit.type.${unitType}`),
            })),
          ]}
        />

        {/* Tanpa ikon: kontrol tanggal/jam bawaan browser punya lebar teks
            sendiri yang tidak bisa dikecilkan — ikon membuatnya terpotong di 375px.
            Labelnya sudah menjelaskan isi field. */}
        <div className="flex gap-3">
          <Input
            label={t('dashboard:availability.date')}
            type="date"
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setResult(null);
            }}
          />
          <Input
            label={t('dashboard:availability.time')}
            type="time"
            value={time}
            onChange={(event) => {
              setTime(event.target.value);
              setResult(null);
            }}
          />
        </div>

        <Button fullWidth icon={Search} onClick={check}>
          {t('common:action.check')}
        </Button>

        {result && (
          <output
            className="rounded-md border border-gold-200 bg-gold-50 px-3 py-2.5 text-center"
          >
            <p className="num text-h3 text-ink">
              {result.available > 0
                ? t('dashboard:availability.result', { count: result.available })
                : t('dashboard:availability.resultEmpty')}
            </p>
            <p className="num mt-0.5 text-body-sm text-muted">
              {t('dashboard:availability.resultHint', { total: result.total })}
            </p>
          </output>
        )}
      </CardBody>
    </Card>
  );
}
