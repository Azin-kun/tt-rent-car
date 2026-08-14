# TT Rent Car

Aplikasi manajemen rental mobil untuk pemilik dan admin rental. PWA mobile-first,
dwibahasa Indonesia–Inggris, berjalan penuh tanpa backend.

TT diambil dari **Tampa Taruno**, nama pemilik rentalnya.

## Cuplikan fitur

| Layar | Isi |
|---|---|
| Beranda | 4 KPI bersparkline, tren pendapatan, status sewa, grafik booking, cek ketersediaan, tipe armada, booking terbaru, pengingat, lini masa aktivitas |
| Unit | Cari nama/plat, saring status dan tipe, urutkan harga, tambah/ubah unit lengkap dengan unggah foto |
| Detail Unit | Galeri geser, spesifikasi, fitur, grafik kilometer 12 bulan, pengingat, hapus berkonfirmasi |
| Booking | KPI, grafik kembali vs batal, cari, saring, form booking tervalidasi, tandai lunas, batalkan |
| Kalender | Strip tanggal bertitik, agenda per jam, saring pickup/return, detail jadwal |
| Klien | CRUD penuh termasuk **dokumen legalitas** (KTP, SIM, paspor) beserta nomornya, riwayat booking |
| Sopir | Cari, saring status, jam kerja, performa, jadwal, CRUD penuh |
| Pembayaran | KPI invoice, cari, saring status, detail invoice |
| Pengeluaran | Saldo, arus kas dua seri, rincian kategori, CRUD pengeluaran |
| Pelacakan | Peta Leaflet + OpenStreetMap, marker unit, rute, panel tiga posisi, fallback offline |
| Pesan | Daftar percakapan dan chat gelembung |
| Pengaturan | Bahasa, mata uang, notifikasi, atur ulang data contoh |

## Teknologi

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · Zustand ·
Recharts · Leaflet · react-hook-form + zod · i18next · vite-plugin-pwa

## Menjalankan

```bash
cd tt-rent-car
npm install
npm run dev
```

Kredensial demo tampil di layar masuk: `admin@ttrentcar.id` / `ttrentcar`.

```bash
npm run typecheck   # cek tipe
npm run build       # build produksi
npm run preview     # jalankan hasil build
```

Halaman design system ada di `/dev`, hanya saat mode pengembangan.

## Catatan data

Aplikasi berjalan di atas **data contoh** yang dibangkitkan deterministik dan disimpan
di `localStorage`. Semua perubahan bertahan setelah refresh dan bisa dikembalikan lewat
**Pengaturan → Atur Ulang Data**.

Seluruh akses data melewati `src/data/repo.ts`. Saat backend nyata masuk, cukup isi ulang
berkas itu — komponennya tidak perlu disentuh.

## Dokumen

- [blueprint.md](blueprint.md) — rencana lengkap: design system, model data, peta layar, aturan kerja
- [handoff.md](handoff.md) — status, keputusan yang sudah dikunci, dan jebakan yang sudah pernah ditemui

## Lisensi

Belum ditentukan. Tambahkan berkas `LICENSE` sebelum dipakai atau dibagikan pihak lain.
