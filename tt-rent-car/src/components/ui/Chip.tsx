import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  selected?: boolean;
  icon?: LucideIcon;
  /** Angka kecil di kanan label, mis. jumlah hasil. */
  count?: number;
  children: ReactNode;
}

/** Chip filter untuk baris scroll horizontal. Tampil 36px, area sentuh 44px. */
export function Chip({ selected = false, icon: Icon, count, className, children, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "relative inline-flex h-9 shrink-0 select-none items-center gap-1.5 rounded-full px-3.5",
        "text-body-sm font-medium transition-colors",
        "after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']",
        selected
          ? 'bg-maroon-700 text-white'
          : 'border border-border bg-surface text-ink-soft hover:bg-gold-50',
        className,
      )}
      {...props}
    >
      {Icon && <Icon size={14} aria-hidden="true" />}
      {children}
      {count !== undefined && (
        <span
          className={cn(
            'num rounded-full px-1.5 text-caption',
            selected ? 'bg-maroon-900 text-white' : 'bg-slate-100 text-slate-700',
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}
