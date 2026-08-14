import { RouterProvider } from 'react-router';
import { ToastProvider } from '@/components/ui';
import { router } from '@/app/routes';

export default function App() {
  return (
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  );
}
