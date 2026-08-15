import { useEffect, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2 } from 'lucide-react';
import { z } from 'zod';
import { Button, IconButton, Input, Select, Sheet, useToast } from '@/components/ui';
import { repo } from '@/data/repo';
import type { Client, DocumentType } from '@/types';
import { DocumentPhotoField } from './DocumentPhotoField';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DOCUMENT_TYPES: DocumentType[] = ['ktp', 'sim', 'passport', 'other'];

export interface ClientFormSheetProps {
  open: boolean;
  onClose: () => void;
  /** Isi untuk mode ubah; kosongkan untuk mode tambah. */
  client?: Client | null;
  /** Dipanggil setelah klien baru tersimpan — dipakai form booking untuk langsung memilihnya. */
  onCreated?: (client: Client) => void;
}

export function ClientFormSheet({ open, onClose, client, onCreated }: ClientFormSheetProps) {
  const { t } = useTranslation(['clients', 'common']);
  const toast = useToast();
  const editing = Boolean(client);

  const schema = useMemo(
    () =>
      z.object({
        name: z.string().min(1, t('clients:validation.nameRequired')),
        email: z
          .string()
          .refine((value) => EMAIL_PATTERN.test(value), t('clients:validation.emailInvalid')),
        phone: z.string().min(1, t('clients:validation.phoneRequired')),
        address: z.string().min(1, t('clients:validation.addressRequired')),
        documents: z
          .array(
            z.object({
              type: z.enum(DOCUMENT_TYPES),
              number: z.string().min(1, t('clients:validation.documentNumberRequired')),
              photo: z.string().optional(),
            }),
          )
          .min(1, t('clients:validation.documentsRequired')),
      }),
    [t],
  );

  type FormValues = z.infer<typeof schema>;

  const emptyValues: FormValues = {
    name: '',
    email: '',
    phone: '',
    address: '',
    // Penyewa baru minimal menyerahkan satu identitas — barisnya sudah tersedia.
    documents: [{ type: 'ktp', number: '', photo: undefined }],
  };

  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: emptyValues });

  const { fields, append, remove } = useFieldArray({ control, name: 'documents' });

  // Isi ulang tiap sheet dibuka supaya mode ubah memuat data terbaru.
  useEffect(() => {
    if (!open) return;
    reset(
      client
        ? {
            name: client.name,
            email: client.email,
            phone: client.phone,
            address: client.address,
            documents: client.documents.length
              ? client.documents.map((document) => ({
                  type: document.type,
                  number: document.number,
                  photo: document.photo,
                }))
              : emptyValues.documents,
          }
        : emptyValues,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, client, reset]);

  const submit = handleSubmit((values) => {
    const documents = values.documents.map((document, index) => ({
      id: client ? `${client.id}-doc-${index + 1}` : `doc-${Date.now()}-${index + 1}`,
      type: document.type,
      number: document.number.trim(),
      photo: document.photo,
    }));

    if (client) {
      repo.clients.update(client.id, { ...values, documents });
      toast.show(t('clients:form.updated', { name: values.name }));
    } else {
      const created: Client = {
        id: `c-${Date.now()}`,
        ...values,
        documents,
        avatar: '',
        points: 0,
      };
      repo.clients.add(created);
      toast.show(t('clients:form.created', { name: values.name }));
      onCreated?.(created);
    }
    onClose();
  });

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={editing ? t('clients:form.editTitle') : t('clients:form.addTitle')}
      snapPoints={[82, 96]}
      footer={
        <Button fullWidth loading={isSubmitting} onClick={() => void submit()}>
          {t('clients:form.submit')}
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
        <Input label={t('clients:form.name')} error={errors.name?.message} {...register('name')} />
        <Input
          type="email"
          inputMode="email"
          label={t('clients:form.email')}
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          type="tel"
          inputMode="tel"
          label={t('clients:form.phone')}
          error={errors.phone?.message}
          {...register('phone')}
        />
        <Input
          label={t('clients:form.address')}
          error={errors.address?.message}
          {...register('address')}
        />

        <section className="border-t border-border pt-4">
          <h3 className="text-caption uppercase text-muted">{t('clients:form.documents')}</h3>
          <p className="mt-0.5 text-body-sm text-muted">{t('clients:form.documentsHint')}</p>

          <ul className="mt-3 flex flex-col gap-3">
            {fields.map((field, index) => (
              <li key={field.id} className="rounded-md border border-border bg-surface p-3">
                <div className="flex items-end gap-2">
                  <Select
                    className="w-32"
                    label={t('common:document.select')}
                    options={DOCUMENT_TYPES.map((type) => ({
                      value: type,
                      label: t(`common:document.${type}`),
                    }))}
                    {...register(`documents.${index}.type`)}
                  />
                  <Input
                    inputMode="numeric"
                    label={t('common:document.number')}
                    error={errors.documents?.[index]?.number?.message}
                    {...register(`documents.${index}.number`)}
                  />
                  <IconButton
                    icon={Trash2}
                    variant="danger"
                    label={t('clients:form.removeDocument')}
                    disabled={fields.length === 1}
                    onClick={() => remove(index)}
                  />
                </div>

                <Controller
                  control={control}
                  name={`documents.${index}.photo`}
                  render={({ field: photoField }) => (
                    <DocumentPhotoField
                      value={photoField.value}
                      onChange={photoField.onChange}
                      typeLabel={t(`common:document.${watch(`documents.${index}.type`)}`)}
                    />
                  )}
                />
              </li>
            ))}
          </ul>

          {errors.documents?.root && (
            <p className="mt-2 text-body-sm text-maroon-700">{errors.documents.root.message}</p>
          )}

          <Button
            className="mt-3"
            size="sm"
            variant="secondary"
            icon={Plus}
            onClick={() => append({ type: 'sim', number: '' })}
          >
            {t('clients:form.addDocument')}
          </Button>
        </section>
      </form>
    </Sheet>
  );
}
