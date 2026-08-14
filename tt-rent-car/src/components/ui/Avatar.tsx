import { useState } from 'react';
import { cn } from '@/lib/cn';
import { STATUS_TONES, type StatusTone } from '@/lib/status';

const SIZES = {
  sm: { box: 'size-8', text: 'text-caption', dot: 'size-2' },
  md: { box: 'size-10', text: 'text-body-sm', dot: 'size-2.5' },
  lg: { box: 'size-14', text: 'text-h3', dot: 'size-3' },
} as const;

export interface AvatarProps {
  src?: string;
  /** Dipakai untuk inisial fallback dan teks alternatif. */
  name: string;
  size?: keyof typeof SIZES;
  /** Titik nada di pojok kanan bawah. */
  status?: StatusTone;
  className?: string;
}

function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');
}

export function Avatar({ src, name, size = 'md', status, className }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const s = SIZES[size];

  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          loading="lazy"
          onError={() => setFailed(true)}
          className={cn(s.box, 'rounded-full border border-border object-cover')}
        />
      ) : (
        <span
          role="img"
          aria-label={name}
          className={cn(
            s.box,
            s.text,
            'inline-flex items-center justify-center rounded-full',
            'border border-gold-200 bg-gold-100 font-semibold text-gold-900',
          )}
        >
          {initialsOf(name)}
        </span>
      )}

      {status && (
        <span
          aria-hidden="true"
          className={cn(
            s.dot,
            STATUS_TONES[status].dotClassName,
            'absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-surface',
          )}
        />
      )}
    </span>
  );
}
