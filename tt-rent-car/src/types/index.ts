/** Model domain TT Rent Car. Sumber: blueprint.md §5. */

export type UnitType = 'sedan' | 'suv' | 'hatchback' | 'mpv' | 'pickup';
export type UnitStatus = 'available' | 'unavailable' | 'maintenance';
export type Transmission = 'automatic' | 'manual';
export type FuelType = 'petrol' | 'diesel' | 'hybrid' | 'electric';

export type BookingStatus = 'upcoming' | 'ongoing' | 'returned' | 'cancelled';
export type PaymentStatus = 'paid' | 'pending' | 'overdue';
export type InvoiceStatus = 'completed' | 'awaiting' | 'overdue';
export type DriverStatus = 'onDuty' | 'sickLeave' | 'halfDayLeave' | 'off';
export type TripStatus = 'onTrip' | 'returned';

export type ExpenseCategory =
  | 'maintenance'
  | 'salary'
  | 'fuel'
  | 'insurance'
  | 'supplies'
  | 'marketing';

export interface Unit {
  id: string;
  name: string;
  brand: string;
  type: UnitType;
  /** IDR per hari. */
  pricePerDay: number;
  status: UnitStatus;
  stock: number;
  transmission: Transmission;
  seats: number;
  fuel: FuelType;
  plate: string;
  images: string[];
  /** Kunci i18n, bukan teks harfiah (blueprint aturan §8.1). */
  aboutKey: string;
  /** Angka mentah — satuan dirender per locale, tidak disimpan. */
  specs: { rangeKm: number; topSpeedKmh: number; accelerationSec: number };
  /** Daftar kunci i18n. */
  featureKeys: string[];
  totalKmThisYear: number;
  /** `monthIndex` 0–11 — nama bulan dirender per locale, bukan disimpan. */
  monthlyKm: { monthIndex: number; km: number }[];
}

export interface Booking {
  id: string;
  code: string;
  unitId: string;
  clientId: string;
  driverId: string | null;
  bookingDate: string;
  startDate: string;
  endDate: string;
  /** Jam serah terima, format `HH:mm`. Kalender butuh ini untuk mengurutkan agenda. */
  pickupTime: string;
  returnTime: string;
  days: number;
  amount: number;
  paymentStatus: PaymentStatus;
  status: BookingStatus;
}

export type DocumentType = 'ktp' | 'sim' | 'passport' | 'other';

export interface ClientDocument {
  id: string;
  type: DocumentType;
  /** Nomor dokumen. Rental wajib mencatatnya sebagai jaminan legalitas penyewa. */
  number: string;
  /**
   * Foto dokumen sebagai data URI JPEG, opsional.
   *
   * PERHATIAN: ini data identitas sensitif dan tersimpan polos di localStorage.
   * Cukup untuk demo; sebelum dipakai sungguhan pindahkan ke penyimpanan
   * terenkripsi di sisi server.
   */
  photo?: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  avatar: string;
  points: number;
  documents: ClientDocument[];
}

export interface DriverSchedule {
  date: string;
  clientId: string;
  unitId: string;
  time: string;
}

export interface Driver {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  avatar: string;
  status: DriverStatus;
  workHours: number;
  /** Skala 0–5. */
  performance: number;
  schedule: DriverSchedule[];
}

export interface Invoice {
  id: string;
  code: string;
  bookingId: string;
  clientId: string;
  unitId: string;
  ratePerDay: number;
  days: number;
  amount: number;
  dueDate: string;
  status: InvoiceStatus;
}

export interface Expense {
  id: string;
  /** Kunci i18n. */
  titleKey: string;
  category: ExpenseCategory;
  quantity: number;
  amount: number;
  date: string;
  status: 'completed' | 'pending';
}

/** [lat, lng] */
export type LatLng = [number, number];

export interface TrackingSession {
  id: string;
  bookingId: string;
  clientId: string;
  unitId: string;
  status: TripStatus;
  startDate: string;
  endDate: string;
  tripMinutes: number;
  distanceKm: number;
  route: LatLng[];
  current: LatLng;
}

export type ReminderType = 'maintenance' | 'return' | 'payment' | 'inspection';

export interface Reminder {
  id: string;
  type: ReminderType;
  unitId: string;
  date: string;
}

export type ActivityType =
  | 'bookingCompleted'
  | 'paymentPending'
  | 'rentalStarted'
  | 'unitReturned';

export interface Activity {
  id: string;
  type: ActivityType;
  clientId: string;
  unitId: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  /** `client` = pesan masuk, `admin` = balasan kita. */
  from: 'client' | 'admin';
  /** Isi pesan literal — konten dari orang, bukan teks antarmuka. */
  text: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  clientId: string;
  /** Teks contoh — diganti data asli saat backend masuk. */
  preview: string;
  timestamp: string;
  unread: number;
}

/** Booking yang sudah digabung dengan unit, klien, dan sopirnya. */
export interface BookingDetailed extends Booking {
  unit: Unit | undefined;
  client: Client | undefined;
  driver: Driver | undefined;
}
