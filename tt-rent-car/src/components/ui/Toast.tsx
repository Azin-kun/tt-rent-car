import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/cn';
import { STATUS_TONES, type StatusTone } from '@/lib/status';

interface ToastItem {
  id: number;
  message: string;
  tone: StatusTone;
}

interface ToastContextValue {
  show: (message: string, tone?: StatusTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const DISMISS_AFTER_MS = 4000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const show = useCallback((message: string, tone: StatusTone = 'positive') => {
    const id = nextId.current++;
    setToasts((current) => [...current, { id, message, tone }]);
    window.setTimeout(
      () => setToasts((current) => current.filter((toast) => toast.id !== id)),
      DISMISS_AFTER_MS,
    );
  }, []);

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="gutter pb-safe-4 pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 pt-4">
        {toasts.map((toast) => {
          const style = STATUS_TONES[toast.tone];
          const Icon = style.icon;
          return (
            <div
              key={toast.id}
              role={toast.tone === 'critical' ? 'alert' : 'status'}
              className={cn(
                'pointer-events-auto flex w-full max-w-sm items-center gap-2.5',
                'rounded-md px-4 py-3 text-body-sm font-medium shadow-md',
                style.className,
              )}
            >
              <Icon size={16} className="shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1">{toast.message}</span>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast harus dipakai di dalam <ToastProvider>');
  return context;
}
