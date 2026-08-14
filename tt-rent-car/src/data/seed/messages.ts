import type { ChatMessage } from '@/types';
import { CONVERSATIONS } from './conversations';
import { createRandom, isoAt, pick, randomInt } from './random';

const random = createRandom(8823);

/**
 * Isi percakapan literal, bukan kunci i18n — sama seperti `Conversation.preview`:
 * ini pesan dari orang, dan pesan asli tidak diterjemahkan.
 */
const OPENERS = [
  'Halo, selamat siang.',
  'Pagi, Pak. Mau tanya soal sewa.',
  'Permisi, saya klien TT Rent Car.',
] as const;

const ADMIN_REPLIES = [
  'Selamat siang, ada yang bisa kami bantu?',
  'Baik, saya cek dulu ya.',
  'Siap, sudah kami catat.',
  'Terima kasih sudah mengabari.',
  'Boleh, silakan datang ke kantor jam kerja.',
] as const;

const CLIENT_FOLLOWUPS = [
  'Baik, terima kasih.',
  'Kalau begitu saya konfirmasi besok ya.',
  'Oke siap.',
  'Tolong dikabari kalau sudah siap.',
] as const;

export const CHAT_MESSAGES: ChatMessage[] = CONVERSATIONS.flatMap((conversation, index) => {
  const dayOffset = -randomInt(random, 0, 4);
  const startHour = randomInt(random, 8, 15);

  const lines: { from: ChatMessage['from']; text: string }[] = [
    { from: 'client', text: pick(random, OPENERS) },
    { from: 'admin', text: pick(random, ADMIN_REPLIES) },
    // Cuplikan di daftar percakapan harus sama dengan pesan terakhir klien.
    { from: 'client', text: conversation.preview },
  ];

  if (random() < 0.7) {
    lines.push({ from: 'admin', text: pick(random, ADMIN_REPLIES) });
    if (random() < 0.5) lines.push({ from: 'client', text: pick(random, CLIENT_FOLLOWUPS) });
  }

  return lines.map((line, position) => ({
    id: `msg-${index + 1}-${position + 1}`,
    conversationId: conversation.id,
    from: line.from,
    text: line.text,
    timestamp: isoAt(dayOffset, startHour, position * randomInt(random, 3, 18)),
  }));
});
