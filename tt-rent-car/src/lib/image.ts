/** Sisi terpanjang setelah dikecilkan. Cukup tajam untuk hero 375px pada layar 2x. */
export const PHOTO_MAX_EDGE = 900;

/**
 * Dokumen dikecilkan lebih longgar: NIK di KTP dan nomor SIM harus tetap terbaca
 * saat diperbesar. 900px membuat angkanya pecah.
 */
export const DOCUMENT_MAX_EDGE = 1400;

const JPEG_QUALITY = 0.72;

/** Batas berkas mentah sebelum diproses. */
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

export function formatBytes(bytes: number): string {
  return `${Math.round(bytes / (1024 * 1024))} MB`;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('gagal memuat gambar'));
    };
    image.src = url;
  });
}

/**
 * Kecilkan gambar lalu ubah jadi data URI JPEG.
 *
 * Foto disimpan di localStorage bersama data unit, dan kuotanya cuma ~5 MB.
 * Foto kamera 4 MB akan langsung memenuhinya, jadi pengecilan ini bukan
 * penghalusan — tanpa itu penyimpanan pasti jebol setelah beberapa unggahan.
 */
export async function compressImage(file: File, maxEdge = PHOTO_MAX_EDGE): Promise<string> {
  const image = await loadImage(file);

  const scale = Math.min(1, maxEdge / Math.max(image.width, image.height));
  const width = Math.round(image.width * scale);
  const height = Math.round(image.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas tidak tersedia');

  // Latar putih: JPEG tidak punya alpha, PNG transparan akan jadi hitam tanpa ini.
  context.fillStyle = '#FFFFFF';
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);

  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}
