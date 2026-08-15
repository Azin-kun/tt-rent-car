import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { addDays, format, parseISO, startOfDay } from 'date-fns';
import { z } from 'zod';
import { Button, Input, Select, Sheet, useToast } from '@/components/ui';
import { repo } from '@/data/repo';
import { useFormat } from '@/lib/format';
import type { Booking, BookingStatus } from '@/types';
import { ClientFormSheet } from '@/features/clients/ClientFormSheet';
import { ClientSearchField } from './ClientSearchField';

export interface BookingFormSheetProps {
  open: boolean;
  onClose: () => void;
}

/** Status ditentukan tanggal, sama seperti aturan di seed — bukan dipilih pengguna. */
function statusFor(startIso: string, days: number): BookingStatus {
  const today = startOfDay(new Date());
  const start = startOfDay(parseISO(startIso));
  const end = addDays(start, days);

  if (start > today) return 'upcoming';
  if (end < today) return 'returned';
  return 'ongoing';
}

/** Nomor kode berikutnya diambil dari kode terbesar yang sudah ada. */
function nextCode(existing: Booking[]): string {
  const highest = existing.reduce((max, booking) => {
    const number = Number(booking.code.replace(/\D/g, ''));
    return Number.isFinite(number) && number > max ? number : max;
  }, 1000);
  return `BK-TT${highest + 1}`;
}

export function BookingFormSheet({ open, onClose }: BookingFormSheetProps) {
  const { t } = useTranslation(['bookings', 'common']);
  const f = useFormat();
  const toast = useToast();

  const units = repo.units.useAll();
  const drivers = repo.drivers.useAll();
  const bookings = repo.bookings.useAll();

  const schema = useMemo(
    () =>
      z.object({
        clientId: z.string().min(1, t('bookings:validation.clientRequired')),
        unitId: z.string().min(1, t('bookings:validation.unitRequired')),
        startDate: z.string().min(1, t('bookings:validation.dateRequired')),
        pickupTime: z.string().min(1, t('bookings:validation.timeRequired')),
        days: z.coerce
          .number()
          .int()
          .min(1, t('bookings:validation.daysMin'))
          .max(60, t('bookings:validation.daysMax')),
        driverId: z.string(),
      }),
    [t],
  );

  type FormValues = z.input<typeof schema>;

  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      clientId: '',
      unitId: '',
      startDate: format(new Date(), 'yyyy-MM-dd'),
      pickupTime: '09:00',
      days: 1,
      driverId: '',
    },
  });

  const [clientFormOpen, setClientFormOpen] = useState(false);
  const unitId = watch('unitId');
  const days = Number(watch('days')) || 0;
  const selectedUnit = units.find((unit) => unit.id === unitId);
  const total = (selectedUnit?.pricePerDay ?? 0) * days;

  const submit = handleSubmit((values) => {
    const parsed = schema.parse(values);
    const start = startOfDay(parseISO(parsed.startDate));
    const code = nextCode(bookings);
    const unit = units.find((item) => item.id === parsed.unitId);

    repo.bookings.add({
      id: `b-${Date.now()}`,
      code,
      unitId: parsed.unitId,
      clientId: parsed.clientId,
      driverId: parsed.driverId || null,
      bookingDate: new Date().toISOString(),
      startDate: start.toISOString(),
      endDate: addDays(start, parsed.days).toISOString(),
      pickupTime: parsed.pickupTime,
      // Pengembalian dijadwalkan di jam yang sama dengan serah terima.
      returnTime: parsed.pickupTime,
      days: parsed.days,
      amount: (unit?.pricePerDay ?? 0) * parsed.days,
      paymentStatus: 'pending',
      status: statusFor(parsed.startDate, parsed.days),
    });

    toast.show(t('bookings:form.created', { code }));
    reset();
    onClose();
  });

  return (
    <>
    {/* Sheet booking ditutup sementara saat form klien terbuka: dua sheet
        bertumpuk membuat Esc dan ketuk-latar mengenai yang salah. Isian booking
        tetap utuh karena komponennya tidak dilepas dari pohon. */}
    <Sheet
      open={open && !clientFormOpen}
      onClose={onClose}
      title={t('bookings:form.title')}
      snapPoints={[80, 95]}
      footer={
        <Button fullWidth loading={isSubmitting} onClick={() => void submit()}>
          {t('bookings:form.submit')}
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
        <Controller
          control={control}
          name="clientId"
          render={({ field }) => (
            <ClientSearchField
              value={field.value}
              onChange={field.onChange}
              onAddNew={() => setClientFormOpen(true)}
              error={errors.clientId?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="unitId"
          render={({ field }) => (
            <Select
              {...field}
              label={t('bookings:form.unit')}
              placeholder={t('bookings:form.selectUnit')}
              error={errors.unitId?.message}
              options={units.map((unit) => ({
                value: unit.id,
                label: `${unit.name} — ${f.currency(unit.pricePerDay)}`,
              }))}
            />
          )}
        />

        <div className="flex gap-3">
          <Input
            type="date"
            label={t('bookings:form.startDate')}
            error={errors.startDate?.message}
            {...register('startDate')}
          />
          <Input
            type="time"
            label={t('bookings:form.pickupTime')}
            error={errors.pickupTime?.message}
            {...register('pickupTime')}
          />
        </div>

        <Input
          type="number"
          inputMode="numeric"
          min={1}
          max={60}
          label={t('bookings:form.days')}
          error={errors.days?.message}
          {...register('days')}
        />

        <Controller
          control={control}
          name="driverId"
          render={({ field }) => (
            <Select
              {...field}
              label={t('bookings:form.driver')}
              options={[
                { value: '', label: t('bookings:form.noDriver') },
                ...drivers.map((driver) => ({ value: driver.id, label: driver.name })),
              ]}
            />
          )}
        />

        {selectedUnit && days > 0 && (
          <div className="rounded-md border border-gold-200 bg-gold-50 p-3">
            <p className="text-caption uppercase text-gold-900">{t('bookings:form.total')}</p>
            <p className="num mt-0.5 text-h2 text-ink">{f.currency(total)}</p>
            <p className="num mt-0.5 text-body-sm text-muted">
              {t('bookings:form.totalHint', {
                price: f.currency(selectedUnit.pricePerDay),
                days,
              })}
            </p>
          </div>
        )}
      </form>
    </Sheet>

    <ClientFormSheet
      open={clientFormOpen}
      onClose={() => setClientFormOpen(false)}
      onCreated={(client) => setValue('clientId', client.id, { shouldValidate: true })}
    />
    </>
  );
}
