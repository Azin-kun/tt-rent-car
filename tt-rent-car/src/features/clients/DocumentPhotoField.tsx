import { useRef, useState, type ChangeEvent } from 'react';
import { Camera, ImageUp, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, IconButton } from '@/components/ui';
import { DOCUMENT_MAX_EDGE, MAX_UPLOAD_BYTES, compressImage, formatBytes } from '@/lib/image';

export interface DocumentPhotoFieldProps {
  value?: string;
  onChange: (photo: string | undefined) => void;
  /** Nama jenis dokumen, dipakai untuk teks alternatif. */
  typeLabel: string;
}

export function DocumentPhotoField({ value, onChange, typeLabel }: DocumentPhotoFieldProps) {
  const { t } = useTranslation(['clients', 'common']);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError('');

    if (!file.type.startsWith('image/')) {
      setError(t('clients:form.photoInvalid'));
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError(t('clients:form.photoTooLarge', { size: formatBytes(MAX_UPLOAD_BYTES) }));
      return;
    }

    setBusy(true);
    try {
      onChange(await compressImage(file, DOCUMENT_MAX_EDGE));
    } catch {
      setError(t('clients:form.photoInvalid'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-2">
      {value ? (
        <div className="flex items-center gap-2 rounded-md border border-border bg-slate-50 p-2">
          <img
            src={value}
            alt={t('clients:form.photoOf', { type: typeLabel })}
            className="h-16 w-24 shrink-0 rounded-sm object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-body-sm text-ink">{t('clients:form.documentPhoto')}</p>
            <button
              type="button"
              onClick={() => cameraRef.current?.click()}
              className="tap text-body-sm font-medium text-maroon-700 hover:underline"
            >
              {t('clients:form.retakePhoto')}
            </button>
          </div>
          <IconButton
            icon={Trash2}
            variant="ghost"
            label={t('clients:form.removeDocumentPhoto')}
            className="text-maroon-700"
            onClick={() => onChange(undefined)}
          />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="secondary"
              icon={Camera}
              loading={busy}
              onClick={() => cameraRef.current?.click()}
            >
              {t('clients:form.takePhoto')}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              icon={ImageUp}
              onClick={() => galleryRef.current?.click()}
            >
              {t('clients:form.pickPhoto')}
            </Button>
          </div>
          <p className="mt-1 text-caption text-muted">{t('clients:form.photoOptional')}</p>
        </>
      )}

      {error && <p className="mt-1 text-body-sm text-maroon-700">{error}</p>}

      {/* `capture="environment"` membuka kamera belakang langsung di HP.
          Di desktop atribut ini diabaikan dan jatuh ke pemilih berkas biasa,
          jadi tombol galeri tetap disediakan terpisah. */}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(event) => void handleFile(event)}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => void handleFile(event)}
      />
    </div>
  );
}
