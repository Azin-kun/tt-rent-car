import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { Loader2, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover active:bg-maroon-900',
  secondary: 'border border-border bg-surface text-ink hover:bg-gold-50 active:bg-gold-100',
  ghost: 'text-ink-soft hover:bg-gold-50 active:bg-gold-100',
  danger: 'border border-maroon-200 bg-maroon-50 text-maroon-700 hover:bg-maroon-100',
};

/** `sm` tampil 36px tapi area sentuhnya tetap 44px lewat pseudo-element. */
const SIZES: Record<ButtonSize, string> = {
  sm: "h-9 gap-1.5 px-3 text-body-sm after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']",
  md: 'h-11 gap-2 px-4 text-body',
};

const BASE =
  'relative inline-flex select-none items-center justify-center rounded-md font-medium ' +
  'transition-colors disabled:pointer-events-none disabled:opacity-50';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  icon?: LucideIcon;
  iconRight?: LucideIcon;
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  icon: Icon,
  iconRight: IconRight,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  const iconSize = size === 'sm' ? 15 : 17;

  return (
    <button
      type="button"
      disabled={disabled ?? loading}
      aria-busy={loading || undefined}
      className={cn(BASE, VARIANTS[variant], SIZES[size], fullWidth && 'w-full', className)}
      {...props}
    >
      {loading ? (
        <Loader2 size={iconSize} className="animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon size={iconSize} aria-hidden="true" />
      )}
      {children}
      {IconRight && !loading && <IconRight size={iconSize} aria-hidden="true" />}
    </button>
  );
}

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: ButtonVariant;
  icon: LucideIcon;
  /** Wajib — tombol ikon tanpa teks butuh nama yang terbaca screen reader. */
  label: string;
  badge?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

export function IconButton({
  variant = 'ghost',
  icon: Icon,
  label,
  badge,
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(BASE, VARIANTS[variant], 'size-11 shrink-0', className)}
      {...props}
    >
      <Icon size={19} aria-hidden="true" />
      {badge}
    </button>
  );
}
