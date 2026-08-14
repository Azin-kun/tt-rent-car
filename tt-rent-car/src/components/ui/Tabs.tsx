import { cn } from '@/lib/cn';

export interface TabItem<T extends string> {
  value: T;
  label: string;
}

export interface TabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Nama grup untuk screen reader. */
  label: string;
  className?: string;
}

/**
 * Segmented control — padanan mobile dari toggle "All / Pickup / Return"
 * di referensi. Bukan tab ARIA penuh: tidak ada tabpanel yang dikaitkan,
 * jadi pakai radiogroup supaya perilakunya jujur.
 */
export function Tabs<T extends string>({ items, value, onChange, label, className }: TabsProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('inline-flex rounded-full border border-border bg-surface p-1', className)}
    >
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(item.value)}
            className={cn(
              'relative h-9 flex-1 select-none rounded-full px-4 text-body-sm font-medium transition-colors',
              "after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']",
              selected ? 'bg-maroon-700 text-white' : 'text-ink-soft hover:bg-gold-50',
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
