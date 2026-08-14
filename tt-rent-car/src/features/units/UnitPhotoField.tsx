import { useRef, useState, type ChangeEvent } from 'react';
import { ImagePlus, Star, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, IconButton } from '@/components/ui';
import { MAX_UPLOAD_BYTES, compressImage, formatBytes } from '@/lib/image';
import { cn } from '@/lib/cn';

export const MAX_PHOTOS = 4;

export interface UnitPhotoFieldProps {
  value: string[];
  onChange: (photos: string[]) => void;
}

export function UnitPhotoField({ value, onChange }: UnitPhotoFieldProps) {
  const { t } = useTranslation(['units', 'common']);
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    event.target.value = '';
    if (files.length === 0) return;

    setError('');
    setBusy(true);

    const accepted: string[] = [];
    for (const file of files.slice(0, MAX_PHOTOS - value.length)) {
      if (!file.type.startsWith('image/')) {
        setError(t('units:form.photoInvalid'));
        continue;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        setError(t('units:form.photoTooLarge', { size: formatBytes(MAX_UPLOAD_BYTES) }));
        continue;
      }
      try {
        accepted.push(await compressImage(file));
      } catch {
        setError(t('units:form.photoInvalid'));
      }
    }

    setBusy(false);
    if (accepted.length > 0) onChange([...value, ...accepted]);
  };

  const remove = (index: number) => onChange(value.filter((_, position) => position !== index));

  /** Foto pertama dipakai sebagai gambar kartu, jadi urutan bisa diubah. */
  const makePrimary = (index: number) =>
    onChange([value[index], ...value.filter((_, position) => position !== index)]);

  return (
    <section className="border-t border-border pt-4">
      <h3 className="text-caption uppercase text-muted">{t('units:form.photosSection')}</h3>
      <p className="mt-0.5 text-body-sm text-muted">{t('units:form.photosHint')}</p>

      {value.length > 0 && (
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {value.map((src, index) => (
            <li
              key={`${index}-${src.slice(-16)}`}
              className="overflow-hidden rounded-md border border-border bg-slate-50"
            >
              <img
                src={src}
                alt={t('units:form.photosSection')}
                className="h-24 w-full object-contain"
              />

              <div className="flex items-center justify-between gap-1 border-t border-border bg-surface px-1.5 py-1">
                <span
                  className={cn(
                    'truncate text-caption',
                    index === 0 ? 'text-maroon-700' : 'text-muted',
                  )}
                >
                  {index === 0 ? t('units:form.photoPrimary') : `${index + 1}`}
                </span>

                <span className="flex shrink-0">
                  {index > 0 && (
                    <IconButton
                      icon={Star}
                      variant="ghost"
                      label={t('units:form.makePrimary')}
                      className="size-9"
                      onClick={() => makePrimary(index)}
                    />
                  )}
                  <IconButton
                    icon={Trash2}
                    variant="ghost"
                    label={t('units:form.removePhoto')}
                    className="size-9 text-maroon-700"
                    onClick={() => remove(index)}
                  />
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {error && <p className="mt-2 text-body-sm text-maroon-700">{error}</p>}

      <div className="mt-3 flex items-center gap-3">
        <Button
          size="sm"
          variant="secondary"
          icon={ImagePlus}
          loading={busy}
          disabled={value.length >= MAX_PHOTOS}
          onClick={() => inputRef.current?.click()}
        >
          {t('units:form.addPhoto')}
        </Button>
        <span className="num text-body-sm text-muted">
          {t('units:form.photoCount', { count: value.length, max: MAX_PHOTOS })}
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => void handleFiles(event)}
      />
    </section>
  );
}
