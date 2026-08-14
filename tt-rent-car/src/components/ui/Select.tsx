import { useId, type Ref, type SelectHTMLAttributes } from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label?: string;
  hint?: string;
  error?: string;
  icon?: LucideIcon;
  options: SelectOption[];
  placeholder?: string;
  ref?: Ref<HTMLSelectElement>;
}

/** Pakai <select> asli supaya di HP muncul picker bawaan sistem. */
export function Select({
  label,
  hint,
  error,
  icon: Icon,
  options,
  placeholder,
  id,
  className,
  disabled,
  ...props
}: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const messageId = `${selectId}-msg`;
  const message = error ?? hint;

  return (
    <div className="w-full min-w-0">
      {label && (
        <label htmlFor={selectId} className="mb-1.5 block text-body-sm font-medium text-ink">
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
        <select
          id={selectId}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'h-11 w-full appearance-none rounded-md border bg-surface pr-9 text-body text-ink',
            'transition-colors disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-muted',
            Icon ? 'pl-9' : 'pl-3',
            error ? 'border-maroon-400' : 'border-border hover:border-border-strong',
            className,
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={17}
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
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
