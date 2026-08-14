import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';

import { AppShell, type RouteHandle } from './layouts/AppShell';
import { AuthLayout } from './layouts/AuthLayout';
import { LoginPage } from '@/features/auth/LoginPage';
import { RequireAuth } from '@/features/auth/RequireAuth';

/**
 * Layar dimuat malas supaya recharts (dan nanti leaflet) tidak ikut di bongkah
 * pertama. Shell + login harus tetap eager — itu yang tampil paling awal.
 */
const DashboardPage = lazy(() =>
  import('@/features/dashboard').then((m) => ({ default: m.DashboardPage })),
);
const BookingsPage = lazy(() =>
  import('@/features/bookings').then((m) => ({ default: m.BookingsPage })),
);
const UnitsPage = lazy(() => import('@/features/units').then((m) => ({ default: m.UnitsPage })));
const UnitDetailPage = lazy(() =>
  import('@/features/units').then((m) => ({ default: m.UnitDetailPage })),
);
const CalendarPage = lazy(() =>
  import('@/features/calendar').then((m) => ({ default: m.CalendarPage })),
);
const ClientsPage = lazy(() =>
  import('@/features/clients').then((m) => ({ default: m.ClientsPage })),
);
const DriversPage = lazy(() =>
  import('@/features/drivers').then((m) => ({ default: m.DriversPage })),
);
const PaymentsPage = lazy(() =>
  import('@/features/payments').then((m) => ({ default: m.PaymentsPage })),
);
const ExpensesPage = lazy(() =>
  import('@/features/expenses').then((m) => ({ default: m.ExpensesPage })),
);
const TrackingPage = lazy(() =>
  import('@/features/tracking').then((m) => ({ default: m.TrackingPage })),
);
const MessagesPage = lazy(() =>
  import('@/features/messages').then((m) => ({ default: m.MessagesPage })),
);
const ChatPage = lazy(() =>
  import('@/features/messages').then((m) => ({ default: m.ChatPage })),
);
const SettingsPage = lazy(() =>
  import('@/features/settings').then((m) => ({ default: m.SettingsPage })),
);
const handle = (h: RouteHandle) => h;

/**
 * Halaman design system hanya ada saat `npm run dev`. Di build produksi ia ikut
 * ter-precache service worker — ~450 KB (Recharts) untuk halaman yang tidak
 * pernah dibuka pengguna.
 *
 * `lazy()` sengaja dipanggil di dalam cabang: kalau berdiri di lingkup modul,
 * Rollup tidak bisa membuktikan ia tak terpakai dan tetap membangun bongkahnya.
 */
const devRoutes = import.meta.env.DEV
  ? (() => {
      const KitchenSink = lazy(() =>
        import('@/features/dev/KitchenSink').then((m) => ({ default: m.KitchenSink })),
      );
      return [
        { path: 'dev', element: <KitchenSink />, handle: handle({ title: 'Design System' }) },
      ];
    })()
  : [];

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <DashboardPage />, handle: handle({ titleKey: 'dashboard' }) },
          { path: 'bookings', element: <BookingsPage />, handle: handle({ titleKey: 'bookings' }) },
          { path: 'units', element: <UnitsPage />, handle: handle({ titleKey: 'units' }) },
          {
            path: 'units/:id',
            element: <UnitDetailPage />,
            handle: handle({ titleKey: 'unitDetails', showBack: true }),
          },
          { path: 'calendar', element: <CalendarPage />, handle: handle({ titleKey: 'calendar' }) },
          { path: 'clients', element: <ClientsPage />, handle: handle({ titleKey: 'clients' }) },
          { path: 'drivers', element: <DriversPage />, handle: handle({ titleKey: 'drivers' }) },
          { path: 'payments', element: <PaymentsPage />, handle: handle({ titleKey: 'payments' }) },
          { path: 'expenses', element: <ExpensesPage />, handle: handle({ titleKey: 'expenses' }) },
          { path: 'tracking', element: <TrackingPage />, handle: handle({ titleKey: 'tracking' }) },
          { path: 'messages', element: <MessagesPage />, handle: handle({ titleKey: 'messages' }) },
          {
            path: 'messages/:id',
            element: <ChatPage />,
            handle: handle({ titleKey: 'messages', showBack: true }),
          },
          { path: 'settings', element: <SettingsPage />, handle: handle({ titleKey: 'settings' }) },
          ...devRoutes,
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
