import type { LatLng, TrackingSession } from '@/types';
import { BOOKINGS } from './bookings';
import { createRandom, randomInt } from './random';

const SESSION_COUNT = 9;
const random = createRandom(6106);

/** Monas, Jakarta Pusat — titik acuan semua rute contoh. */
const JAKARTA_CENTER: LatLng = [-6.1754, 106.8272];

/**
 * Rute contoh: jalan acak dari titik awal di sekitar Jakarta.
 * Bukan data GPS asli — Fase 11 hanya menggambar polyline ini.
 */
function makeRoute(steps: number): LatLng[] {
  const start: LatLng = [
    JAKARTA_CENTER[0] + (random() - 0.5) * 0.08,
    JAKARTA_CENTER[1] + (random() - 0.5) * 0.08,
  ];

  const route: LatLng[] = [start];
  for (let step = 1; step < steps; step += 1) {
    const [lat, lng] = route[step - 1];
    route.push([lat + (random() - 0.5) * 0.012, lng + (random() - 0.5) * 0.012]);
  }
  return route;
}

/** Ambil sewa yang sedang berjalan lebih dulu, baru yang sudah kembali. */
const CANDIDATES = [
  ...BOOKINGS.filter((booking) => booking.status === 'ongoing'),
  ...BOOKINGS.filter((booking) => booking.status === 'returned'),
].slice(0, SESSION_COUNT);

export const TRACKING_SESSIONS: TrackingSession[] = CANDIDATES.map((booking, index) => {
  const route = makeRoute(randomInt(random, 6, 12));
  const onTrip = booking.status === 'ongoing';

  return {
    id: `t-${String(index + 1).padStart(2, '0')}`,
    bookingId: booking.id,
    clientId: booking.clientId,
    unitId: booking.unitId,
    status: onTrip ? 'onTrip' : 'returned',
    startDate: booking.startDate,
    endDate: booking.endDate,
    tripMinutes: randomInt(random, 45, 890),
    distanceKm: randomInt(random, 12, 340),
    route,
    // Yang masih jalan berhenti di tengah rute; yang sudah kembali di ujung.
    current: onTrip ? route[Math.floor(route.length / 2)] : route[route.length - 1],
  };
});
