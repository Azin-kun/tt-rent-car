import type { Activity, ActivityType, Reminder } from '@/types';
import { BOOKINGS } from './bookings';
import { INVOICES } from './invoices';
import { UNITS } from './units';
import { createRandom, isoAt, isoDay, randomInt } from './random';

const random = createRandom(1907);

/** Pengingat diturunkan dari kondisi armada, bukan diacak. */
export const REMINDERS: Reminder[] = [
  ...UNITS.filter((unit) => unit.status === 'maintenance').map((unit, index) => ({
    id: `r-m-${index + 1}`,
    type: 'maintenance' as const,
    unitId: unit.id,
    date: isoDay(randomInt(random, 0, 5)),
  })),
  ...BOOKINGS.filter((booking) => booking.status === 'ongoing')
    .slice(0, 3)
    .map((booking, index) => ({
      id: `r-r-${index + 1}`,
      type: 'return' as const,
      unitId: booking.unitId,
      date: booking.endDate,
    })),
  ...INVOICES.filter((invoice) => invoice.status === 'overdue')
    .slice(0, 2)
    .map((invoice, index) => ({
      id: `r-p-${index + 1}`,
      type: 'payment' as const,
      unitId: invoice.unitId,
      date: invoice.dueDate,
    })),
  ...UNITS.slice(0, 2).map((unit, index) => ({
    id: `r-i-${index + 1}`,
    type: 'inspection' as const,
    unitId: unit.id,
    date: isoDay(randomInt(random, 6, 20)),
  })),
].sort((a, b) => a.date.localeCompare(b.date));

/**
 * Lini masa diambil dari beberapa jenis kejadian yang berbeda, bukan dipetakan
 * satu-satu dari status booking. Pemetaan satu-satu membuat hampir semua baris
 * berbunyi "belum lunas" — lini masa jadi monoton dan tidak informatif.
 */
const ACTIVITY_SOURCES: { type: ActivityType; take: number; match: (b: (typeof BOOKINGS)[number]) => boolean }[] = [
  { type: 'rentalStarted', take: 3, match: (b) => b.status === 'ongoing' },
  { type: 'unitReturned', take: 3, match: (b) => b.status === 'returned' },
  {
    type: 'bookingCompleted',
    take: 3,
    match: (b) => b.status === 'returned' && b.paymentStatus === 'paid',
  },
  {
    type: 'paymentPending',
    take: 3,
    match: (b) => b.paymentStatus === 'pending' || b.paymentStatus === 'overdue',
  },
];

export const ACTIVITIES: Activity[] = ACTIVITY_SOURCES.flatMap(({ type, take, match }, group) =>
  BOOKINGS.filter(match)
    .slice(0, take)
    .map((booking, index) => ({
      id: `a-${group + 1}-${index + 1}`,
      type,
      clientId: booking.clientId,
      unitId: booking.unitId,
      timestamp: isoAt(
        -randomInt(random, 0, 2),
        randomInt(random, 8, 19),
        randomInt(random, 0, 59),
      ),
    })),
).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
