import { differenceInCalendarDays, parseISO } from 'date-fns';
import type { Booking, BookingStatus, PaymentStatus } from '@/types';
import { CLIENTS } from './clients';
import { DRIVERS } from './drivers';
import { UNITS } from './units';
import { TODAY, createRandom, isoDay, pad, pick, pickWeighted, randomInt } from './random';

/**
 * Menyebar ~8 bulan ke belakang supaya chart tren punya isi di setiap bulan.
 * 90 sewa untuk 12 unit ≈ 11 per bulan — wajar untuk rental kecil.
 */
const BOOKING_COUNT = 90;
const EARLIEST_START_OFFSET = -240;
const LATEST_START_OFFSET = 25;
/** 8 unit sedang disewa dari 12 — utilisasi wajar untuk rental kecil. */
const ONGOING_COUNT = 8;
const UPCOMING_COUNT = 10;
const random = createRandom(31337);

/** Status ditentukan tanggal, bukan diacak — supaya data selalu konsisten. */
function statusFor(startIso: string, endIso: string, cancelled: boolean): BookingStatus {
  if (cancelled) return 'cancelled';
  const start = parseISO(startIso);
  const end = parseISO(endIso);
  if (differenceInCalendarDays(start, TODAY) > 0) return 'upcoming';
  if (differenceInCalendarDays(end, TODAY) < 0) return 'returned';
  return 'ongoing';
}

/**
 * Durasi diikat ke kelas harga. Tanpa ini, satu Alphard 14 hari (Rp 35 jt)
 * menelan seluruh pendapatan bulan itu dan membuat delta KPI melonjak ratusan
 * persen. Mobil mewah disewa harian untuk acara, bukan berminggu-minggu.
 */
function clampDuration(days: number, pricePerDay: number): number {
  if (pricePerDay >= 1_500_000) return Math.min(days, 3);
  if (pricePerDay >= 800_000) return Math.min(days, 7);
  return days;
}

/**
 * Sebaran tanggal dibuat berlapis, bukan acak rata. Acak rata di rentang
 * 8 bulan hanya menyisakan satu sewa berjalan — dasbor jadi terlihat mati.
 * Lapisan: sebagian dipaksa sedang berjalan, sebagian akan datang,
 * sisanya riwayat yang mengisi chart tren.
 */
function startOffsetFor(index: number, days: number): number {
  if (index < ONGOING_COUNT) return -randomInt(random, 0, Math.max(0, days - 1));
  if (index < ONGOING_COUNT + UPCOMING_COUNT) return randomInt(random, 1, LATEST_START_OFFSET);
  return randomInt(random, EARLIEST_START_OFFSET, -1);
}

function paymentFor(status: BookingStatus): PaymentStatus {
  if (status === 'returned') return pickWeighted(random, [['paid', 9], ['overdue', 1]]);
  if (status === 'cancelled') return pickWeighted(random, [['pending', 3], ['paid', 1]]);
  if (status === 'ongoing') return pickWeighted(random, [['paid', 6], ['pending', 3], ['overdue', 1]]);
  return pickWeighted(random, [['pending', 6], ['paid', 4]]);
}

export const BOOKINGS: Booking[] = Array.from({ length: BOOKING_COUNT }, (_, index) => {
  const unit = pick(random, UNITS);
  const client = pick(random, CLIENTS);
  const days = clampDuration(
    pickWeighted(random, [
      [1, 3],
      [2, 4],
      [3, 4],
      [5, 2],
      [7, 2],
      [14, 1],
      [30, 1],
    ]),
    unit.pricePerDay,
  );

  const startOffset = startOffsetFor(index, days);
  const startDate = isoDay(startOffset);
  const endDate = isoDay(startOffset + days);
  // Sewa yang dipaksa berjalan tidak boleh dibatalkan — itu yang bikin dasbor hidup.
  const cancelled = index >= ONGOING_COUNT && random() < 0.12;
  const status = statusFor(startDate, endDate, cancelled);

  return {
    id: `b-${pad(index + 1, 3)}`,
    code: `BK-TT${1000 + index + 1}`,
    unitId: unit.id,
    clientId: client.id,
    // Sopir hanya untuk sebagian sewa — sisanya lepas kunci.
    driverId: random() < 0.45 ? pick(random, DRIVERS).id : null,
    bookingDate: isoDay(startOffset - randomInt(random, 1, 10)),
    startDate,
    endDate,
    // Jam operasional 07:00–19:00, kelipatan 30 menit.
    pickupTime: `${pad(randomInt(random, 7, 18), 2)}:${pick(random, ['00', '30'])}`,
    returnTime: `${pad(randomInt(random, 8, 19), 2)}:${pick(random, ['00', '30'])}`,
    days,
    amount: unit.pricePerDay * days,
    paymentStatus: paymentFor(status),
    status,
  };
}).sort((a, b) => b.startDate.localeCompare(a.startDate));
