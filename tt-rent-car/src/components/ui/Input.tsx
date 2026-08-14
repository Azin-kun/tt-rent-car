import { useId, type InputHTMLAttributes, type Ref } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  icon?: LucideIcon;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  label,
  hint,
  error,
  icon: Icon,
  id,
  className,
  disabled,
  ...props
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-msg`;
  const message = error ?? hint;

  return (
    // `min-w-0` supaya di dalam flex row input bisa menyusut di bawah lebar
    // bawaannya — `type="date"` dan `type="time"` punya lebar intrinsik besar
    // yang kalau tidak ditahan akan menjebol layar 375px.
    <div className="w-full min-w-0">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-body-sm font-medium text-ink">
          {label}
        </label>
      )}

      <div className="relative">
        {Icon && (
          <Icon
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
        )}
        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'h-11 w-full rounded-md border bg-surface px-3 text-body text-ink',
            'placeholder:text-slate-400 transition-colors',
            'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-muted',
            Icon && 'pl-9',
            error
              ? 'border-maroon-400 focus-visible:outline-maroon-700'
              : 'border-border hover:border-border-strong',
            className,
          )}
          {...props}
        />
      </div>

      {message && (
        <p
          id={messageId}
          className={cn('mt-1.5 text-body-sm', error ? 'text-maroon-700' : 'text-muted')}
        >
          {message}
        </p>
      )}
    </div>
  );
}
