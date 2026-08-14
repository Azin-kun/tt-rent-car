import { useTranslation } from 'react-i18next';
import { NavLink, useLocation } from 'react-router';
import { cn } from '@/lib/cn';
import { MORE_PATHS, MORE_TAB, TAB_ITEMS } from '@/app/nav';

const ITEM_BASE =
  'relative flex h-14 flex-1 select-none flex-col items-center justify-center gap-0.5 ' +
  'text-caption transition-colors';

function ActiveBar({ show }: { show: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'absolute top-0 h-0.5 w-8 rounded-b-full bg-maroon-700 transition-opacity',
        show ? 'opacity-100' : 'opacity-0',
      )}
    />
  );
}

export interface BottomNavProps {
  onOpenMore: () => void;
  moreOpen: boolean;
}

export function BottomNav({ onOpenMore, moreOpen }: BottomNavProps) {
  const { t } = useTranslation('nav');
  const { pathname } = useLocation();
  const moreActive = moreOpen || MORE_PATHS.includes(pathname);

  return (
    <nav
      aria-label={t('more')}
      className="safe-b safe-x fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface"
    >
      <ul className="flex">
        {TAB_ITEMS.map(({ path, labelKey, icon: Icon }) => (
          <li key={path} className="flex flex-1">
            <NavLink to={path} end={path === '/'} className="flex flex-1">
              {({ isActive }) => (
                <span
                  className={cn(ITEM_BASE, isActive ? 'text-maroon-700' : 'text-muted')}
                >
                  <ActiveBar show={isActive} />
                  <Icon size={21} aria-hidden="true" />
                  {t(labelKey)}
                </span>
              )}
            </NavLink>
          </li>
        ))}

        <li className="flex flex-1">
          <button
            type="button"
            onClick={onOpenMore}
            aria-expanded={moreOpen}
            className={cn(ITEM_BASE, moreActive ? 'text-maroon-700' : 'text-muted')}
          >
            <ActiveBar show={moreActive} />
            <MORE_TAB.icon size={21} aria-hidden="true" />
            {t(MORE_TAB.labelKey)}
          </button>
        </li>
      </ul>
    </nav>
  );
}
