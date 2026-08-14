import { ArrowLeft, Bell, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Avatar, IconButton } from '@/components/ui';
import { useAuthStore } from '@/data/store/auth';

export interface AppBarProps {
  title: string;
  /** Tampilkan tombol kembali, bukan judul biasa. */
  showBack?: boolean;
  /** Jumlah notifikasi belum dibaca. 0 = titik disembunyikan. */
  unreadCount?: number;
  onOpenProfile?: () => void;
}

export function AppBar({ title, showBack = false, unreadCount = 0, onOpenProfile }: AppBarProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  return (
    <header className="safe-t safe-x sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
      <div className="flex h-14 items-center gap-1 px-2">
        {showBack && (
          <IconButton
            icon={ArrowLeft}
            label={t('action.back')}
            onClick={() => void navigate(-1)}
          />
        )}

        <h1 className="min-w-0 flex-1 truncate px-2 text-h1 text-ink">{title}</h1>

        <IconButton icon={Search} label={t('action.search')} />

        <IconButton
          icon={Bell}
          label={t('nav:messages', { defaultValue: 'Notifikasi' })}
          badge={
            unreadCount > 0 ? (
              <span
                aria-hidden="true"
                className="absolute right-2.5 top-2.5 size-2 rounded-full bg-maroon-700 ring-2 ring-surface"
              />
            ) : undefined
          }
        />

        {user && (
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label={user.name}
            className="tap ml-1 inline-flex items-center justify-center rounded-full"
          >
            <Avatar name={user.name} size="sm" />
          </button>
        )}
      </div>
    </header>
  );
}
