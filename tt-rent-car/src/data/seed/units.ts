import type { Unit } from '@/types';
import { createRandom, randomInt } from './random';

const PLACEHOLDER = '/cars/placeholder.svg';

const FEATURES_BASE = ['ac', 'bluetooth', 'usbCharging', 'powerWindows'] as const;
const FEATURES_MID = ['backupCamera', 'keylessEntry', 'audioSystem'] as const;
const FEATURES_HIGH = ['cruiseControl', 'spaciousTrunk', 'safetyPackage'] as const;

type Tier = 'base' | 'mid' | 'high';

function featureKeys(tier: Tier): string[] {
  const keys: string[] = [...FEATURES_BASE];
  if (tier !== 'base') keys.push(...FEATURES_MID);
  if (tier === 'high') keys.push(...FEATURES_HIGH);
  return keys.map((key) => `unit.feature.${key}` as string);
}

/** 12 bulan pemakaian kilometer, deterministik per unit. */
function monthlyKm(seed: number, average: number) {
  const random = createRandom(seed);
  return Array.from({ length: 12 }, (_, monthIndex) => ({
    monthIndex,
    km: randomInt(random, Math.round(average * 0.55), Math.round(average * 1.45)),
  }));
}

interface UnitSpec {
  id: string;
  brand: string;
  name: string;
  type: Unit['type'];
  pricePerDay: number;
  status: Unit['status'];
  stock: number;
  transmission: Unit['transmission'];
  seats: number;
  fuel: Unit['fuel'];
  plate: string;
  tier: Tier;
  rangeKm: number;
  topSpeedKmh: number;
  accelerationSec: number;
  avgKm: number;
}

const SPECS: UnitSpec[] = [
  { id: 'u-01', brand: 'Toyota', name: 'Avanza G', type: 'mpv', pricePerDay: 350_000, status: 'available', stock: 6, transmission: 'manual', seats: 7, fuel: 'petrol', plate: 'B 1421 TTR', tier: 'base', rangeKm: 520, topSpeedKmh: 170, accelerationSec: 13.2, avgKm: 1450 },
  { id: 'u-02', brand: 'Daihatsu', name: 'Xenia R', type: 'mpv', pricePerDay: 330_000, status: 'available', stock: 4, transmission: 'manual', seats: 7, fuel: 'petrol', plate: 'B 1638 TTR', tier: 'base', rangeKm: 510, topSpeedKmh: 168, accelerationSec: 13.5, avgKm: 1320 },
  { id: 'u-03', brand: 'Honda', name: 'Brio RS', type: 'hatchback', pricePerDay: 300_000, status: 'available', stock: 5, transmission: 'automatic', seats: 5, fuel: 'petrol', plate: 'B 1907 TTR', tier: 'base', rangeKm: 480, topSpeedKmh: 175, accelerationSec: 11.8, avgKm: 1180 },
  { id: 'u-04', brand: 'Daihatsu', name: 'Ayla X', type: 'hatchback', pricePerDay: 250_000, status: 'maintenance', stock: 3, transmission: 'manual', seats: 5, fuel: 'petrol', plate: 'B 1255 TTR', tier: 'base', rangeKm: 450, topSpeedKmh: 160, accelerationSec: 14.1, avgKm: 980 },
  { id: 'u-05', brand: 'Toyota', name: 'Innova Reborn', type: 'mpv', pricePerDay: 600_000, status: 'available', stock: 5, transmission: 'automatic', seats: 7, fuel: 'diesel', plate: 'B 1774 TTR', tier: 'mid', rangeKm: 780, topSpeedKmh: 180, accelerationSec: 11.2, avgKm: 1720 },
  { id: 'u-06', brand: 'Toyota', name: 'Innova Zenix', type: 'mpv', pricePerDay: 750_000, status: 'available', stock: 3, transmission: 'automatic', seats: 7, fuel: 'hybrid', plate: 'B 1802 TTR', tier: 'high', rangeKm: 900, topSpeedKmh: 185, accelerationSec: 9.8, avgKm: 1610 },
  { id: 'u-07', brand: 'Honda', name: 'HR-V SE', type: 'suv', pricePerDay: 500_000, status: 'available', stock: 4, transmission: 'automatic', seats: 5, fuel: 'petrol', plate: 'B 1533 TTR', tier: 'mid', rangeKm: 600, topSpeedKmh: 185, accelerationSec: 10.7, avgKm: 1290 },
  { id: 'u-08', brand: 'Toyota', name: 'Fortuner VRZ', type: 'suv', pricePerDay: 900_000, status: 'available', stock: 2, transmission: 'automatic', seats: 7, fuel: 'diesel', plate: 'B 1188 TTR', tier: 'high', rangeKm: 820, topSpeedKmh: 190, accelerationSec: 10.2, avgKm: 1540 },
  { id: 'u-09', brand: 'Mitsubishi', name: 'Pajero Sport', type: 'suv', pricePerDay: 950_000, status: 'unavailable', stock: 0, transmission: 'automatic', seats: 7, fuel: 'diesel', plate: 'B 1046 TTR', tier: 'high', rangeKm: 840, topSpeedKmh: 190, accelerationSec: 10.5, avgKm: 1480 },
  { id: 'u-10', brand: 'Toyota', name: 'Alphard G', type: 'mpv', pricePerDay: 2_500_000, status: 'available', stock: 2, transmission: 'automatic', seats: 7, fuel: 'hybrid', plate: 'B 1001 TTR', tier: 'high', rangeKm: 950, topSpeedKmh: 180, accelerationSec: 9.3, avgKm: 860 },
  { id: 'u-11', brand: 'Mitsubishi', name: 'Triton HDX', type: 'pickup', pricePerDay: 700_000, status: 'available', stock: 3, transmission: 'manual', seats: 5, fuel: 'diesel', plate: 'B 9312 TTR', tier: 'mid', rangeKm: 760, topSpeedKmh: 170, accelerationSec: 12.4, avgKm: 1930 },
  { id: 'u-12', brand: 'Honda', name: 'Civic RS', type: 'sedan', pricePerDay: 700_000, status: 'maintenance', stock: 1, transmission: 'automatic', seats: 5, fuel: 'petrol', plate: 'B 1720 TTR', tier: 'mid', rangeKm: 640, topSpeedKmh: 200, accelerationSec: 8.4, avgKm: 1110 },
];

export const UNITS: Unit[] = SPECS.map((spec, index) => {
  const months = monthlyKm(1000 + index, spec.avgKm);
  return {
    id: spec.id,
    name: `${spec.brand} ${spec.name}`,
    brand: spec.brand,
    type: spec.type,
    pricePerDay: spec.pricePerDay,
    status: spec.status,
    stock: spec.stock,
    transmission: spec.transmission,
    seats: spec.seats,
    fuel: spec.fuel,
    plate: spec.plate,
    images: [PLACEHOLDER, PLACEHOLDER, PLACEHOLDER],
    aboutKey: `unit.about.${spec.type}`,
    specs: {
      rangeKm: spec.rangeKm,
      topSpeedKmh: spec.topSpeedKmh,
      accelerationSec: spec.accelerationSec,
    },
    featureKeys: featureKeys(spec.tier),
    totalKmThisYear: months.reduce((sum, month) => sum + month.km, 0),
    monthlyKm: months,
  };
});
