import type { Conversation } from '@/types';
import { CLIENTS } from './clients';
import { createRandom, isoAt, randomInt } from './random';

const random = createRandom(5150);

/**
 * Isi pesan sengaja literal, bukan kunci i18n: ini konten dari klien,
 * bukan teks antarmuka. Pesan asli juga tidak diterjemahkan.
 */
const PREVIEWS = [
  'Pak, unitnya bisa diantar ke Bandara Soetta jam 6 pagi?',
  'Sudah saya transfer ya, mohon dicek.',
  'Boleh perpanjang 2 hari lagi tidak?',
  'Terima kasih, mobilnya bersih dan nyaman.',
  'AC-nya kurang dingin, tolong dicek saat pengembalian.',
  'Apakah ada unit 7 seater untuk akhir pekan ini?',
  'Saya telat 1 jam, macet di tol dalam kota.',
  'Bisa minta invoice untuk keperluan kantor?',
] as const;

export const CONVERSATIONS: Conversation[] = PREVIEWS.map((preview, index) => ({
  id: `m-${String(index + 1).padStart(2, '0')}`,
  clientId: CLIENTS[index % CLIENTS.length].id,
  preview,
  timestamp: isoAt(-randomInt(random, 0, 4), randomInt(random, 7, 20), randomInt(random, 0, 59)),
  unread: random() < 0.4 ? randomInt(random, 1, 4) : 0,
})).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
