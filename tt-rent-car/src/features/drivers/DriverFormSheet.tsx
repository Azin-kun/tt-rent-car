import { useEffect, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { Button, Input, Select, Sheet, useToast } from '@/components/ui';
import { repo } from '@/data/repo';
import type { Driver, DriverStatus } from '@/types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DRIVER_STATUSES: DriverStatus[] = ['onDuty', 'sickLeave', 'halfDayLeave', 'off'];

export interface DriverFormSheetProps {
  open: boolean;
  onClose: () => void;
  driver?: Driver | null;
}

export function DriverFormSheet({ open, onClose, driver }: DriverFormSheetProps) {
  const { t } = useTranslation(['drivers', 'common']);
  const toast = useToast();
  const editing = Boolean(driver);

  const schema = useMemo(
    () =>
      z.object({
        name: z.string().min(1, t('drivers:validation.nameRequired')),
        email: z
          .string()
          .refine((value) => EMAIL_PATTERN.test(value), t('drivers:validation.emailInvalid')),
        phone: z.string().min(1, t('drivers:validation.phoneRequired')),
        address: z.string().min(1, t('drivers:validation.addressRequired')),
        status: z.enum(DRIVER_STATUSES),
        workHours: z.coerce.number().int().min(0, t('drivers:validation.hoursMin')),
        performance: z.coerce
          .number()
          .min(0, t('drivers:validation.performanceRange'))
          .max(5, t('drivers:validation.performanceRange')),
      }),
    [t],
  );

  type FormValues = z.input<typeof schema>;

  const emptyValues: FormValues = {
    name: '',
    email: '',
    phone: '',
    address: '',
    status: 'onDuty',
    workHours: 0,
    performance: 4,
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: emptyValues });

  useEffect(() => {
    if (!open) return;
    reset(
      driver
        ? {
            name: driver.name,
            email: driver.email,
            phone: driver.phone,
            address: driver.address,
            status: driver.status,
            workHours: driver.workHours,
            performance: driver.performance,
          }
        : emptyValues,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, driver, reset]);

  const submit = handleSubmit((values) => {
    const parsed = schema.parse(values);

    if (driver) {
      // `schedule` sengaja tidak disentuh — jadwal yang sudah tercatat bukan milik form ini.
      repo.drivers.update(driver.id, parsed);
      toast.show(t('drivers:form.updated', { name: parsed.name }));
    } else {
      repo.drivers.add({
        id: `d-${Date.now()}`,
        ...parsed,
        avatar: '',
        schedule: [],
      });
      toast.show(t('drivers:form.created', { name: parsed.name }));
    }
    onClose();
  });

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={editing ? t('drivers:form.editTitle') : t('drivers:form.addTitle')}
      snapPoints={[80, 95]}
      footer={
        <Button fullWidth loading={isSubmitting} onClick={() => void submit()}>
          {t('drivers:form.submit')}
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
        <Input label={t('drivers:form.name')} error={errors.name?.message} {...register('name')} />
        <Input
          type="email"
          inputMode="email"
          label={t('drivers:form.email')}
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          type="tel"
          inputMode="tel"
          label={t('drivers:form.phone')}
          error={errors.phone?.message}
          {...register('phone')}
        />
        <Input
          label={t('drivers:form.address')}
          error={errors.address?.message}
          {...register('address')}
        />

        <Select
          label={t('drivers:form.status')}
          options={DRIVER_STATUSES.map((value) => ({
            value,
            label: t(`common:status.${value}`),
          }))}
          {...register('status')}
        />

        <div className="flex gap-3">
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            label={t('drivers:form.workHours')}
            error={errors.workHours?.message}
            {...register('workHours')}
          />
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            max={5}
            step={0.1}
            label={t('drivers:form.performance')}
            error={errors.performance?.message}
            {...register('performance')}
          />
        </div>
      </form>
    </Sheet>
  );
}
