import { useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import { useBookingsDetailed } from '@/data/repo';
import type { BookingDetailed } from '@/types';

export type CalendarEventKind = 'pickup' | 'return';

export interface CalendarEvent {
  id: string;
  kind: CalendarEventKind;
  /** `HH:mm` — dipakai untuk mengurutkan agenda. */
  time: string;
  /** Kunci hari `yyyy-MM-dd`. */
  dayKey: string;
  booking: BookingDetailed;
}

export interface CalendarData {
  /** Semua acara, dikelompokkan per hari. */
  byDay: Map<string, CalendarEvent[]>;
  /** Jumlah acara per hari — dipakai titik penanda di strip tanggal. */
  countByDay: Map<string, { pickup: number; return: number }>;
}

export function dayKeyOf(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Satu booking menghasilkan dua acara: serah unit di `startDate` dan
 * pengembalian di `endDate`. Acara dibangun on the fly, tidak disimpan di store —
 * kalau booking berubah, kalender ikut berubah tanpa sinkronisasi manual.
 *
 * Booking yang dibatalkan dilewati: serah terimanya memang tidak terjadi.
 */
export function useCalendarEvents(): CalendarData {
  const bookings = useBookingsDetailed();

  return useMemo(() => {
    const byDay = new Map<string, CalendarEvent[]>();
    const countByDay = new Map<string, { pickup: number; return: number }>();

    const push = (event: CalendarEvent) => {
      const list = byDay.get(event.dayKey);
      if (list) list.push(event);
      else byDay.set(event.dayKey, [event]);

      const counts = countByDay.get(event.dayKey) ?? { pickup: 0, return: 0 };
      counts[event.kind] += 1;
      countByDay.set(event.dayKey, counts);
    };

    for (const booking of bookings) {
      if (booking.status === 'cancelled') continue;

      push({
        id: `${booking.id}-pickup`,
        kind: 'pickup',
        time: booking.pickupTime,
        dayKey: dayKeyOf(parseISO(booking.startDate)),
        booking,
      });

      push({
        id: `${booking.id}-return`,
        kind: 'return',
        time: booking.returnTime,
        dayKey: dayKeyOf(parseISO(booking.endDate)),
        booking,
      });
    }

    for (const list of byDay.values()) {
      list.sort((a, b) => a.time.localeCompare(b.time));
    }

    return { byDay, countByDay };
  }, [bookings]);
}
