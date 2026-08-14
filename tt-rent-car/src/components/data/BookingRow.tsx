import { ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui';
import { useFormat } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { BookingDetailed } from '@/types';

export interface BookingRowProps {
  booking: BookingDetailed;
  onClick?: () => void;
  className?: string;
}

/**
 * Satu baris booking sebagai kartu — pengganti baris tabel desktop di referensi.
 * Dipakai Dashboard dan layar Bookings.
 *
 * Kedua badge duduk di baris atas, bukan di kolom kanan: kolom kanan menyisakan
 * lebar terlalu sempit sehingga nominal terpotong di layar 375px.
 */
export function BookingRow({ booking, onClick, className }: BookingRowProps) {
  const f = useFormat();

  const content = (
    <>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="num text-caption uppercase text-muted">{booking.code}</span>
          <Badge status={booking.status} />
          <Badge status={booking.paymentStatus} />
        </div>

        <p className="mt-1.5 truncate text-body text-ink">{booking.client?.name}</p>
        <p className="truncate text-body-sm text-muted">{booking.unit?.name}</p>

        <p className="num mt-1 text-body-sm text-ink-soft">
          {f.dateRange(booking.startDate, booking.endDate)}
          <span className="mx-1 text-border-strong">·</span>
          {f.currency(booking.amount)}
        </p>
      </div>

      {onClick && (
        <ChevronRight size={17} className="mt-1 shrink-0 text-muted" aria-hidden="true" />
      )}
    </>
  );

  const shared = cn(
    'flex w-full items-start gap-2 rounded-md border border-border bg-surface p-3 text-left',
    className,
  );

  if (!onClick) return <div className={shared}>{content}</div>;

  return (
    <button type="button" onClick={onClick} className={cn(shared, 'hover:bg-gold-50')}>
      {content}
    </button>
  );
}
