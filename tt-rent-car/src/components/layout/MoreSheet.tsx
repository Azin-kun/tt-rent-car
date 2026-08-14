import { ChevronRight, LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Avatar, Sheet } from '@/components/ui';
import { MORE_ITEMS } from '@/app/nav';
import { useAuthStore } from '@/data/store/auth';

export interface MoreSheetProps {
  open: boolean;
  onClose: () => void;
}

export function MoreSheet({ open, onClose }: MoreSheetProps) {
  const { t } = useTranslation(['nav', 'common']);
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const go = (path: string) => {
    onClose();
    void navigate(path);
  };

  return (
    <Sheet open={open} onClose={onClose} title={t('nav:more')} snapPoints={[70, 92]}>
      {user && (
        <div className="mb-4 flex items-center gap-3 rounded-lg border border-border bg-gold-50 p-3">
          <Avatar name={user.name} size="md" />
          <div className="min-w-0">
            <p className="truncate text-h3 text-ink">{user.name}</p>
            <p className="truncate text-body-sm text-muted">{user.role}</p>
          </div>
        </div>
      )}

      <ul className="flex flex-col">
        {MORE_ITEMS.map(({ path, labelKey, icon: Icon }) => (
          <li key={path}>
            <button
              type="button"
              onClick={() => go(path)}
              className="flex w-full items-center gap-3 rounded-md px-2 py-3 text-left hover:bg-gold-50"
            >
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-gold-100 text-gold-900">
                <Icon size={18} aria-hidden="true" />
              </span>
              <span className="flex-1 text-body text-ink">{t(`nav:${labelKey}`)}</span>
              <ChevronRight size={17} className="shrink-0 text-muted" aria-hidden="true" />
            </button>
          </li>
        ))}

        <li className="mt-2 border-t border-border pt-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              logout();
            }}
            className="flex w-full items-center gap-3 rounded-md px-2 py-3 text-left hover:bg-maroon-50"
          >
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-maroon-50 text-maroon-700">
              <LogOut size={18} aria-hidden="true" />
            </span>
            <span className="flex-1 text-body text-maroon-700">{t('common:action.logout')}</span>
          </button>
        </li>
      </ul>
    </Sheet>
  );
}
