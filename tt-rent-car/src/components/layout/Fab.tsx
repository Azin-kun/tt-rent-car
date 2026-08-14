import type { ButtonHTMLAttributes } from 'react';
import { Plus, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface FabProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon?: LucideIcon;
  /** Wajib — tombol tanpa teks butuh nama yang terbaca screen reader. */
  label: string;
}

/** Aksi utama layar. Duduk di atas BottomNav (56px) + safe area. */
export function Fab({ icon: Icon = Plus, label, className, ...props }: FabProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      style={{ bottom: 'calc(3.5rem + env(safe-area-inset-bottom) + 1rem)' }}
      className={cn(
        'fixed right-4 z-40 inline-flex size-14 items-center justify-center rounded-full',
        'bg-primary text-white shadow-md transition-colors hover:bg-primary-hover active:bg-maroon-900',
        className,
      )}
      {...props}
    >
      <Icon size={24} aria-hidden="true" />
    </button>
  );
}
