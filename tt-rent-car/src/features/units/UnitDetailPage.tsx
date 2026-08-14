import { useMemo, useRef, useState } from 'react';
import { Check, ClipboardCheck, CornerDownLeft, Gauge, Pencil, Route, Timer, Trash2, Users, Wallet, Wrench, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { AreaTrend } from '@/components/charts';
import { Badge, Button, Card, CardBody, CardHeader, EmptyState, IconButton, Sheet, useToast } from '@/components/ui';
import { repo } from '@/data/repo';
import { useFormat } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { ReminderType } from '@/types';
import { UnitFormSheet } from './UnitFormSheet';

const REMINDER_ICONS: Record<ReminderType, LucideIcon> = {
  maintenance: Wrench,
  return: CornerDownLeft,
  payment: Wallet,
  inspection: ClipboardCheck,
};

export function UnitDetailPage() {
  const { id } = useParams();
  const { t } = useTranslation(['units', 'common']);
  const f = useFormat();
  const navigate = useNavigate();
  const toast = useToast();

  const unit = repo.units.useById(id);
  const reminders = repo.reminders.useAll();
  const galleryRef = useRef<HTMLDivElement>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const unitReminders = useMemo(
    () => reminders.filter((reminder) => reminder.unitId === id),
    [reminders, id],
  );

  if (!unit) return <EmptyState title={t('units:notFound')} description="" />;

  const specs: { icon: LucideIcon; label: string; value: string }[] = [
    {
      icon: Gauge,
      label: t('common:unit.spec.transmission'),
      value: t(`common:unit.transmission.${unit.transmission}`),
    },
    {
      icon: Users,
      label: t('common:unit.spec.capacity'),
      value: t('common:unit.seats', { count: unit.seats }),
    },
    {
      icon: Route,
      label: t('common:unit.spec.range'),
      value: t('common:unit.measure.km', { value: f.number(unit.specs.rangeKm) }),
    },
    {
      icon: Gauge,
      label: t('common:unit.spec.topSpeed'),
      value: t('common:unit.measure.kmh', { value: f.number(unit.specs.topSpeedKmh) }),
    },
    {
      icon: Timer,
      label: t('common:unit.spec.acceleration'),
      value: t('common:unit.measure.accel', { value: f.number(unit.specs.accelerationSec) }),
    },
  ];

  const scrollToPhoto = (index: number) => {
    const gallery = galleryRef.current;
    if (!gallery) return;
    gallery.scrollTo({ left: index * gallery.clientWidth, behavior: 'smooth' });
  };

  return (
    <>
      <Card className="overflow-hidden">
        <div
          ref={galleryRef}
          onScroll={(event) => {
            const el = event.currentTarget;
            setPhotoIndex(Math.round(el.scrollLeft / el.clientWidth));
          }}
          className="scroll-x flex snap-x snap-mandatory bg-slate-50"
        >
          {unit.images.map((src, index) => (
            <img
              key={index}
              src={src}
              alt={t('units:detail.photoOf', { index: index + 1, total: unit.images.length })}
              className="h-52 w-full shrink-0 snap-center object-contain"
            />
          ))}
        </div>

        {unit.images.length > 1 && (
          <div className="flex justify-center gap-1.5 py-2.5">
            {unit.images.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={t('units:detail.photoOf', { index: index + 1, total: unit.images.length })}
                aria-current={index === photoIndex}
                onClick={() => scrollToPhoto(index)}
                className="tap inline-flex items-center justify-center"
              >
                <span
                  className={cn(
                    'block h-1.5 rounded-full transition-all',
                    index === photoIndex ? 'w-5 bg-maroon-700' : 'w-1.5 bg-slate-300',
                  )}
                />
              </button>
            ))}
          </div>
        )}

        <CardBody className="pt-1">
          <p className="text-body-sm text-muted">{t(`common:unit.type.${unit.type}`)}</p>
          <div className="mt-0.5 flex items-start justify-between gap-3">
            <h2 className="min-w-0 flex-1 text-h1 text-ink">{unit.name}</h2>
            <div className="flex shrink-0 gap-1">
              <IconButton
                icon={Pencil}
                variant="secondary"
                label={t('common:action.edit')}
                onClick={() => setFormOpen(true)}
              />
              <IconButton
                icon={Trash2}
                variant="danger"
                label={t('common:action.delete')}
                onClick={() => setConfirmOpen(true)}
              />
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Badge status={unit.status} />
            <span className="num rounded-full bg-slate-100 px-2 py-0.5 text-caption text-slate-700">
              {t('common:unit.stock', { count: unit.stock })}
            </span>
            <span className="num text-caption text-muted">{unit.plate}</span>
            <span className="num ml-auto text-h3 text-maroon-700">
              {f.currency(unit.pricePerDay)}
              <span className="text-caption text-muted">{t('common:unit.perDay')}</span>
            </span>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title={t('units:detail.about')} />
        <CardBody className="pt-2">
          <p className="text-body text-ink-soft">{t(`common:${unit.aboutKey}`)}</p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title={t('units:detail.specs')} />
        <CardBody className="grid grid-cols-2 gap-3 pt-3">
          {specs.map((spec) => (
            <div key={spec.label} className="flex items-start gap-2">
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-gold-100 text-gold-900">
                <spec.icon size={15} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                {/* Label boleh membungkus — "Kecepatan puncak" tidak muat satu baris di 2 kolom. */}
                <p className="text-caption uppercase text-muted">{spec.label}</p>
                <p className="num truncate text-body-sm text-ink">{spec.value}</p>
              </div>
            </div>
          ))}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title={t('units:detail.features')} />
        <CardBody className="grid grid-cols-1 gap-2 pt-3 min-[480px]:grid-cols-2">
          {unit.featureKeys.map((key) => (
            <p key={key} className="flex items-start gap-2 text-body-sm text-ink">
              <Check size={15} className="mt-0.5 shrink-0 text-maroon-700" aria-hidden="true" />
              {t(`common:${key}`)}
            </p>
          ))}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title={t('units:detail.activity')}
          subtitle={`${t('units:detail.totalKm')}: ${f.km(unit.totalKmThisYear)}`}
        />
        <CardBody className="pt-3">
          <AreaTrend
            data={unit.monthlyKm.map((month) => ({
              label: f.month(month.monthIndex),
              value: month.km,
            }))}
            formatValue={f.km}
            formatAxis={f.number}
            yAxisWidth={52}
            xAxisInterval={1}
            ariaLabel={t('units:detail.activity')}
            seriesIndex={1}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title={t('units:detail.reminders')} />
        <CardBody className="pt-3">
          {unitReminders.length === 0 ? (
            <p className="text-body-sm text-muted">{t('units:detail.remindersEmpty')}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {unitReminders.map((reminder) => {
                const Icon = REMINDER_ICONS[reminder.type];
                return (
                  <li
                    key={reminder.id}
                    className="flex items-start gap-3 rounded-md border border-border bg-gold-50 p-3"
                  >
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-surface text-gold-900">
                      <Icon size={16} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-body-sm text-ink">
                        {t(`common:reminder.${reminder.type}`, { unit: unit.name })}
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

      <UnitFormSheet open={formOpen} unit={unit} onClose={() => setFormOpen(false)} />

      <Sheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t('common:action.delete')}
        snapPoints={[38]}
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
                repo.units.remove(unit.id);
                setConfirmOpen(false);
                toast.show(`${unit.name} — ${t('common:action.delete')}`, 'critical');
                void navigate('/units', { replace: true });
              }}
            >
              {t('common:action.delete')}
            </Button>
          </div>
        }
      >
        <p className="text-body text-ink-soft">{unit.name}</p>
        <p className="num mt-1 text-body-sm text-muted">{unit.plate}</p>
      </Sheet>
    </>
  );
}
