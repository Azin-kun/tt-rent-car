import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export function Card({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-lg border border-border bg-surface shadow-md', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  /** Baris kecil di bawah judul. */
  subtitle?: ReactNode;
  /** Tombol atau menu di sisi kanan. */
  action?: ReactNode;
}

export function CardHeader({ title, subtitle, action, className, ...props }: CardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-3 px-4 pt-4', className)} {...props}>
      <div className="min-w-0">
        <h2 className="truncate text-h3 text-ink">{title}</h2>
        {subtitle && <p className="mt-0.5 text-body-sm text-muted">{subtitle}</p>}
      </div>
      {action && <div className="-mr-2 -mt-2 shrink-0">{action}</div>}
    </div>
  );
}

export function CardBody({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('p-4', className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('border-t border-border px-4 py-3', className)} {...props}>
      {children}
    </div>
  );
}
