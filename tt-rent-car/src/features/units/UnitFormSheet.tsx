import { useEffect, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { z } from 'zod';
import { Button, Input, Select, Sheet, useToast } from '@/components/ui';
import { repo } from '@/data/repo';
import { cn } from '@/lib/cn';
import type { FuelType, Transmission, Unit, UnitStatus, UnitType } from '@/types';
import { UnitPhotoField } from './UnitPhotoField';

const PLACEHOLDER_IMAGE = '/cars/placeholder.svg';

const UNIT_TYPES: UnitType[] = ['mpv', 'suv', 'sedan', 'hatchback', 'pickup'];
const UNIT_STATUSES: UnitStatus[] = ['available', 'maintenance', 'unavailable'];
const TRANSMISSIONS: Transmission[] = ['automatic', 'manual'];
const FUELS: FuelType[] = ['petrol', 'diesel', 'hybrid', 'electric'];

const FEATURE_KEYS = [
  'ac',
  'bluetooth',
  'usbCharging',
  'powerWindows',
  'backupCamera',
  'keylessEntry',
  'audioSystem',
  'cruiseControl',
  'spaciousTrunk',
  'safetyPackage',
] as const;

export interface UnitFormSheetProps {
  open: boolean;
  onClose: () => void;
  unit?: Unit | null;
}

export function UnitFormSheet({ open, onClose, unit }: UnitFormSheetProps) {
  const { t } = useTranslation(['units', 'common']);
  const toast = useToast();
  const editing = Boolean(unit);

  const schema = useMemo(
    () =>
      z.object({
        brand: z.string().min(1, t('units:validation.brandRequired')),
        name: z.string().min(1, t('units:validation.nameRequired')),
        plate: z.string().min(1, t('units:validation.plateRequired')),
        type: z.enum(UNIT_TYPES),
        status: z.enum(UNIT_STATUSES),
        transmission: z.enum(TRANSMISSIONS),
        fuel: z.enum(FUELS),
        pricePerDay: z.coerce.number().min(1, t('units:validation.priceMin')),
        stock: z.coerce.number().int().min(0, t('units:validation.stockMin')),
        seats: z.coerce.number().int().min(2, t('units:validation.seatsMin')),
        rangeKm: z.coerce.number().min(1, t('units:validation.specMin')),
        topSpeedKmh: z.coerce.number().min(1, t('units:validation.specMin')),
        accelerationSec: z.coerce.number().min(1, t('units:validation.specMin')),
        featureKeys: z.array(z.string()),
        images: z.array(z.string()),
      }),
    [t],
  );

  type FormValues = z.input<typeof schema>;

  const emptyValues: FormValues = {
    brand: '',
    name: '',
    plate: '',
    type: 'mpv',
    status: 'available',
    transmission: 'manual',
    fuel: 'petrol',
    pricePerDay: 350000,
    stock: 1,
    seats: 7,
    rangeKm: 500,
    topSpeedKmh: 170,
    accelerationSec: 13,
    featureKeys: ['ac', 'bluetooth', 'usbCharging', 'powerWindows'],
    images: [],
  };

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: emptyValues });

  useEffect(() => {
    if (!open) return;
    reset(
      unit
        ? {
            brand: unit.brand,
            name: unit.name,
            plate: unit.plate,
            type: unit.type,
            status: unit.status,
            transmission: unit.transmission,
            fuel: unit.fuel,
            pricePerDay: unit.pricePerDay,
            stock: unit.stock,
            seats: unit.seats,
            rangeKm: unit.specs.rangeKm,
            topSpeedKmh: unit.specs.topSpeedKmh,
            accelerationSec: unit.specs.accelerationSec,
            // Kunci fitur disimpan lengkap (`unit.feature.ac`); form pakai bagian akhirnya.
            featureKeys: unit.featureKeys.map((key) => key.split('.').at(-1) ?? key),
            // Placeholder bukan foto sungguhan — jangan tampilkan sebagai unggahan.
            images: unit.images.filter((src) => src !== PLACEHOLDER_IMAGE),
          }
        : emptyValues,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, unit, reset]);

  const submit = handleSubmit((values) => {
    const parsed = schema.parse(values);

    const shared = {
      brand: parsed.brand,
      name: parsed.name,
      plate: parsed.plate,
      type: parsed.type,
      status: parsed.status,
      transmission: parsed.transmission,
      fuel: parsed.fuel,
      pricePerDay: parsed.pricePerDay,
      stock: parsed.stock,
      seats: parsed.seats,
      aboutKey: `unit.about.${parsed.type}`,
      specs: {
        rangeKm: parsed.rangeKm,
        topSpeedKmh: parsed.topSpeedKmh,
        accelerationSec: parsed.accelerationSec,
      },
      featureKeys: parsed.featureKeys.map((key) => `unit.feature.${key}`),
    };

    // Tanpa foto, kartu unit tetap butuh gambar — pakai placeholder.
    const images = parsed.images.length > 0 ? parsed.images : [PLACEHOLDER_IMAGE];

    try {
      if (unit) {
        repo.units.update(unit.id, { ...shared, images });
        toast.show(t('units:form.updated', { name: parsed.name }));
      } else {
        repo.units.add({
          id: `u-${Date.now()}`,
          ...shared,
          images,
          // Unit baru belum punya riwayat jarak — chart aktivitasnya mulai dari nol.
          totalKmThisYear: 0,
          monthlyKm: Array.from({ length: 12 }, (_, monthIndex) => ({ monthIndex, km: 0 })),
        });
        toast.show(t('units:form.created', { name: parsed.name }));
      }
    } catch {
      // Foto disimpan sebagai data URI di localStorage; kuotanya bisa habis.
      toast.show(t('units:form.photoStorageFull'), 'critical');
      return;
    }
    onClose();
  });

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={editing ? t('units:form.editTitle') : t('units:form.addTitle')}
      snapPoints={[86, 96]}
      footer={
        <Button fullWidth loading={isSubmitting} onClick={() => void submit()}>
          {t('units:form.submit')}
        </Button>
      }
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
        className="flex flex-col gap-4"
      >
        <div className="flex gap-3">
          <Input label={t('units:form.brand')} error={errors.brand?.message} {...register('brand')} />
          <Input label={t('units:form.plate')} error={errors.plate?.message} {...register('plate')} />
        </div>

        <Input label={t('units:form.name')} error={errors.name?.message} {...register('name')} />

        <div className="flex gap-3">
          <Select
            label={t('units:form.type')}
            options={UNIT_TYPES.map((value) => ({
              value,
              label: t(`common:unit.type.${value}`),
            }))}
            {...register('type')}
          />
          <Select
            label={t('units:form.status')}
            options={UNIT_STATUSES.map((value) => ({
              value,
              label: t(`common:status.${value}`),
            }))}
            {...register('status')}
          />
        </div>

        <Input
          type="number"
          inputMode="numeric"
          min={0}
          step={50000}
          label={t('units:form.price')}
          error={errors.pricePerDay?.message}
          {...register('pricePerDay')}
        />

        <div className="flex gap-3">
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            label={t('units:form.stock')}
            error={errors.stock?.message}
            {...register('stock')}
          />
          <Input
            type="number"
            inputMode="numeric"
            min={2}
            label={t('units:form.seats')}
            error={errors.seats?.message}
            {...register('seats')}
          />
        </div>

        <div className="flex gap-3">
          <Select
            label={t('units:form.transmission')}
            options={TRANSMISSIONS.map((value) => ({
              value,
              label: t(`common:unit.transmission.${value}`),
            }))}
            {...register('transmission')}
          />
          <Select
            label={t('units:form.fuel')}
            options={FUELS.map((value) => ({
              value,
              label: t(`common:unit.fuel.${value}`),
            }))}
            {...register('fuel')}
          />
        </div>

        <Controller
          control={control}
          name="images"
          render={({ field }) => (
            <UnitPhotoField value={field.value} onChange={field.onChange} />
          )}
        />

        <section className="border-t border-border pt-4">
          <h3 className="mb-3 text-caption uppercase text-muted">
            {t('units:form.specsSection')}
          </h3>
          <div className="flex flex-col gap-3">
            <div className="flex gap-3">
              <Input
                type="number"
                inputMode="numeric"
                min={1}
                label={t('units:form.range')}
                error={errors.rangeKm?.message}
                {...register('rangeKm')}
              />
              <Input
                type="number"
                inputMode="numeric"
                min={1}
                label={t('units:form.topSpeed')}
                error={errors.topSpeedKmh?.message}
                {...register('topSpeedKmh')}
              />
            </div>
            <Input
              type="number"
              inputMode="decimal"
              min={1}
              step={0.1}
              label={t('units:form.acceleration')}
              error={errors.accelerationSec?.message}
              {...register('accelerationSec')}
            />
          </div>
        </section>

        <section className="border-t border-border pt-4">
          <h3 className="mb-3 text-caption uppercase text-muted">
            {t('units:form.featuresSection')}
          </h3>

          <Controller
            control={control}
            name="featureKeys"
            render={({ field }) => (
              <ul className="flex flex-col gap-1.5">
                {FEATURE_KEYS.map((key) => {
                  const checked = field.value.includes(key);
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() =>
                          field.onChange(
                            checked
                              ? field.value.filter((entry) => entry !== key)
                              : [...field.value, key],
                          )
                        }
                        className="flex w-full items-center gap-2.5 rounded-md px-1 py-2 text-left hover:bg-gold-50"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            'inline-flex size-5 shrink-0 items-center justify-center rounded border',
                            checked
                              ? 'border-maroon-700 bg-maroon-700 text-white'
                              : 'border-border-strong bg-surface',
                          )}
                        >
                          {checked && <Check size={13} />}
                        </span>
                        <span className="min-w-0 flex-1 text-body-sm text-ink">
                          {t(`common:unit.feature.${key}`)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          />
        </section>
      </form>
    </Sheet>
  );
}
