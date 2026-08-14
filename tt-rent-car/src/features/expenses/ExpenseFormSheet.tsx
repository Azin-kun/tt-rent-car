import { useEffect, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { format, parseISO } from 'date-fns';
import { z } from 'zod';
import { Button, Input, Select, Sheet, useToast } from '@/components/ui';
import { EXPENSE_TITLES } from '@/data/seed';
import { repo } from '@/data/repo';
import type { ExpenseCategory } from '@/types';

const CATEGORIES = Object.keys(EXPENSE_TITLES) as ExpenseCategory[];

export interface ExpenseFormSheetProps {
  open: boolean;
  onClose: () => void;
}

export function ExpenseFormSheet({ open, onClose }: ExpenseFormSheetProps) {
  const { t } = useTranslation(['expenses', 'common']);
  const toast = useToast();

  const schema = useMemo(
    () =>
      z.object({
        category: z.string().min(1),
        titleKey: z.string().min(1, t('expenses:validation.titleRequired')),
        quantity: z.coerce.number().int().min(1, t('expenses:validation.quantityMin')),
        amount: z.coerce.number().min(1, t('expenses:validation.amountMin')),
        date: z.string().min(1, t('expenses:validation.dateRequired')),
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
      category: CATEGORIES[0],
      titleKey: '',
      quantity: 1,
      amount: 0,
      date: format(new Date(), 'yyyy-MM-dd'),
    },
  });

  const category = watch('category') as ExpenseCategory;

  // Judul bergantung kategori — kosongkan saat kategori berubah supaya
  // tidak tersisa pasangan kategori/judul yang tidak nyambung.
  useEffect(() => {
    setValue('titleKey', '');
  }, [category, setValue]);

  useEffect(() => {
    if (open) reset();
  }, [open, reset]);

  const submit = handleSubmit((values) => {
    const parsed = schema.parse(values);

    repo.expenses.add({
      id: `e-${Date.now()}`,
      titleKey: `expense.title.${parsed.titleKey}`,
      category: parsed.category as ExpenseCategory,
      quantity: parsed.quantity,
      amount: parsed.amount,
      date: parseISO(parsed.date).toISOString(),
      status: 'pending',
    });

    toast.show(t('expenses:form.created'));
    reset();
    onClose();
  });

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t('expenses:form.title')}
      snapPoints={[78, 95]}
      footer={
        <Button fullWidth loading={isSubmitting} onClick={() => void submit()}>
          {t('expenses:form.submit')}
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
          name="category"
          render={({ field }) => (
            <Select
              {...field}
              label={t('expenses:form.category')}
              options={CATEGORIES.map((value) => ({
                value,
                label: t(`common:expense.category.${value}`),
              }))}
            />
          )}
        />

        <Controller
          control={control}
          name="titleKey"
          render={({ field }) => (
            <Select
              {...field}
              label={t('expenses:form.titleField')}
              placeholder={t('expenses:validation.titleRequired')}
              error={errors.titleKey?.message}
              options={(EXPENSE_TITLES[category] ?? []).map((value) => ({
                value,
                label: t(`common:expense.title.${value}`),
              }))}
            />
          )}
        />

        <div className="flex gap-3">
          <Input
            type="date"
            label={t('expenses:form.date')}
            error={errors.date?.message}
            {...register('date')}
          />
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            label={t('expenses:form.quantity')}
            error={errors.quantity?.message}
            {...register('quantity')}
          />
        </div>

        <Input
          type="number"
          inputMode="numeric"
          min={0}
          step={1000}
          label={t('expenses:form.amount')}
          error={errors.amount?.message}
          {...register('amount')}
        />
      </form>
    </Sheet>
  );
}
