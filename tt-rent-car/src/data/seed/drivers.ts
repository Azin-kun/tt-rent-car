import type { Driver, DriverStatus } from '@/types';
import { CLIENTS } from './clients';
import { UNITS } from './units';
import { createRandom, isoDay, pick, pickWeighted, randomInt } from './random';

const NAMES = [
  ['Slamet Riyadi', 'Jl. Jatinegara Kaum No. 8, Jakarta Timur'],
  ['Joko Susilo', 'Jl. Kalibata Tengah No. 22, Jakarta Selatan'],
  ['Bambang Hartono', 'Jl. Cengkareng Indah No. 41, Jakarta Barat'],
  ['Tono Sugiarto', 'Jl. Kramat Jati No. 15, Jakarta Timur'],
  ['Wahyu Saputra', 'Jl. Pasar Minggu Raya No. 30, Jakarta Selatan'],
  ['Iwan Setiadi', 'Jl. Tanjung Priok No. 7, Jakarta Utara'],
  ['Dedi Mulyadi', 'Jl. Kebon Jeruk No. 63, Jakarta Barat'],
  ['Yusuf Maulana', 'Jl. Johar Baru No. 18, Jakarta Pusat'],
  ['Ari Kurniadi', 'Jl. Ciracas Permai No. 24, Jakarta Timur'],
  ['Eko Prasetyo', 'Jl. Pademangan Timur No. 11, Jakarta Utara'],
  ['Rudi Hermawan', 'Jl. Setiabudi Selatan No. 2, Jakarta Selatan'],
] as const;

const STATUS_WEIGHTS: readonly (readonly [DriverStatus, number])[] = [
  ['onDuty', 7],
  ['sickLeave', 1],
  ['halfDayLeave', 1],
  ['off', 1],
];

const random = createRandom(7411);

export const DRIVERS: Driver[] = NAMES.map(([name, address], index) => {
  const scheduleCount = randomInt(random, 3, 6);

  return {
    id: `d-${String(index + 1).padStart(2, '0')}`,
    name,
    email: `${name.toLowerCase().replace(/\s+/g, '.')}@ttrentcar.id`,
    phone: `08${randomInt(random, 11, 99)}-${randomInt(random, 1000, 9999)}-${randomInt(random, 1000, 9999)}`,
    address,
    avatar: '',
    status: pickWeighted(random, STATUS_WEIGHTS),
    workHours: randomInt(random, 120, 260),
    performance: Number((randomInt(random, 34, 50) / 10).toFixed(1)),
    schedule: Array.from({ length: scheduleCount }, () => ({
      date: isoDay(randomInt(random, -6, 14)),
      clientId: pick(random, CLIENTS).id,
      unitId: pick(random, UNITS).id,
      time: `${String(randomInt(random, 7, 18)).padStart(2, '0')}:${pick(random, ['00', '30'])}`,
    })).sort((a, b) => a.date.localeCompare(b.date) || slotOrder(a.time, b.time)),
  };
});

function slotOrder(a: string, b: string): number {
  return a.localeCompare(b);
}
