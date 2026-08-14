import type { Client } from '@/types';
import { createRandom, randomInt } from './random';

/** Avatar sengaja kosong — komponen Avatar jatuh ke inisial, bukan foto palsu. */
const NAMES = [
  ['Budi Santoso', 'Jl. Kemang Raya No. 12, Jakarta Selatan'],
  ['Siti Rahayu', 'Jl. Cipete Dalam No. 4, Jakarta Selatan'],
  ['Andi Wijaya', 'Jl. Tebet Barat Dalam No. 21, Jakarta Selatan'],
  ['Dewi Lestari', 'Jl. Pluit Karang Ayu No. 8, Jakarta Utara'],
  ['Rizky Pratama', 'Jl. Rawamangun Muka No. 33, Jakarta Timur'],
  ['Putri Anggraini', 'Jl. Kelapa Gading Boulevard No. 5, Jakarta Utara'],
  ['Agus Setiawan', 'Jl. Palmerah Barat No. 17, Jakarta Barat'],
  ['Maya Kusuma', 'Jl. Menteng Dalam No. 9, Jakarta Selatan'],
  ['Hendra Gunawan', 'Jl. Sunter Agung No. 45, Jakarta Utara'],
  ['Nurul Aini', 'Jl. Cempaka Putih Tengah No. 14, Jakarta Pusat'],
  ['Bayu Nugroho', 'Jl. Duren Tiga Selatan No. 27, Jakarta Selatan'],
  ['Rina Marlina', 'Jl. Grogol Petamburan No. 3, Jakarta Barat'],
  ['Fajar Ramadhan', 'Jl. Pondok Bambu Asri No. 19, Jakarta Timur'],
  ['Lia Permata', 'Jl. Senayan Kebayoran No. 6, Jakarta Selatan'],
  ['Doni Kurniawan', 'Jl. Cakung Cilincing No. 52, Jakarta Timur'],
  ['Sari Handayani', 'Jl. Gandaria Tengah No. 11, Jakarta Selatan'],
] as const;

function emailOf(name: string): string {
  return `${name.toLowerCase().replace(/\s+/g, '.')}@contoh.co.id`;
}

const random = createRandom(2026);

export const CLIENTS: Client[] = NAMES.map(([name, address], index) => ({
  id: `c-${String(index + 1).padStart(2, '0')}`,
  name,
  email: emailOf(name),
  phone: `08${randomInt(random, 11, 99)}-${randomInt(random, 1000, 9999)}-${randomInt(random, 1000, 9999)}`,
  address,
  avatar: '',
  points: randomInt(random, 40, 320),
  documents: [
    { id: `doc-${index + 1}-ktp`, type: 'ktp', number: ktpNumber() },
    { id: `doc-${index + 1}-sim`, type: 'sim', number: simNumber() },
    // Sebagian kecil penyewa memakai paspor, mis. warga asing atau perusahaan.
    ...(index % 5 === 0
      ? [{ id: `doc-${index + 1}-passport`, type: 'passport' as const, number: passportNumber() }]
      : []),
  ],
}));

/** NIK 16 digit. */
function ktpNumber(): string {
  return Array.from({ length: 16 }, () => randomInt(random, 0, 9)).join('');
}

/** Nomor SIM 12 digit, dikelompokkan per empat. */
function simNumber(): string {
  return Array.from({ length: 3 }, () =>
    Array.from({ length: 4 }, () => randomInt(random, 0, 9)).join(''),
  ).join(' ');
}

/** Paspor Indonesia: satu huruf + 7 digit. */
function passportNumber(): string {
  const letter = String.fromCharCode(65 + randomInt(random, 0, 25));
  return `${letter}${Array.from({ length: 7 }, () => randomInt(random, 0, 9)).join('')}`;
}
