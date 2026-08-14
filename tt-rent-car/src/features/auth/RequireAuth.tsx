import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuthStore } from '@/data/store/auth';

/**
 * Guard route. Zustand persist membaca localStorage secara sinkron,
 * jadi tidak ada kedipan "belum login" saat refresh.
 */
export function RequireAuth() {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
