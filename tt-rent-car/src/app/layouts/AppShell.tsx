import { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useMatches } from 'react-router';
import { AppBar } from '@/components/layout/AppBar';
import { BottomNav } from '@/components/layout/BottomNav';
import { MoreSheet } from '@/components/layout/MoreSheet';
import { SkeletonList } from '@/components/ui';

/** Metadata route — dibaca AppShell untuk judul app bar dan tombol kembali. */
export interface RouteHandle {
  /** Kunci di namespace `nav`. */
  titleKey?: string;
  /** Judul harfiah — untuk layar yang tidak diterjemahkan (mis. halaman dev). */
  title?: string;
  showBack?: boolean;
}

/** Tinggi BottomNav (56px) + safe area + jarak nafas, supaya konten tidak tertutup. */
const CONTENT_BOTTOM_PADDING = 'calc(3.5rem + env(safe-area-inset-bottom) + 1rem)';

export function AppShell() {
  const { t } = useTranslation('nav');
  const [moreOpen, setMoreOpen] = useState(false);
  const matches = useMatches();

  const handle = [...matches]
    .reverse()
    .map((match) => match.handle as RouteHandle | undefined)
    .find((h) => h?.titleKey ?? h?.title);

  return (
    <div className="min-h-dvh">
      <AppBar
        title={handle?.title ?? (handle?.titleKey ? t(handle.titleKey) : '')}
        showBack={handle?.showBack}
        unreadCount={5}
        onOpenProfile={() => setMoreOpen(true)}
      />

      <main
        className="gutter mx-auto flex max-w-2xl flex-col gap-4 py-4"
        style={{ paddingBottom: CONTENT_BOTTOM_PADDING }}
      >
        <Suspense fallback={<SkeletonList count={3} />}>
          <Outlet />
        </Suspense>
      </main>

      <BottomNav moreOpen={moreOpen} onOpenMore={() => setMoreOpen(true)} />
      <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} />
    </div>
  );
}
