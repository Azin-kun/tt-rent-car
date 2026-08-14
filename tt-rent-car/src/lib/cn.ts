import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * Skala font kustom (theme.css) harus didaftarkan, kalau tidak `text-body-sm`
 * dikira warna teks dan bentrok dengan `text-white`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['display', 'h1', 'h2', 'h3', 'body', 'body-sm', 'caption'] }],
    },
  },
});

/** Gabung class; class Tailwind yang bentrok dimenangkan yang terakhir. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
