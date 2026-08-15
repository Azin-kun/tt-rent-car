# TT Rent Car — Blueprint

> Dokumen rencana. Dibuat 2026-08-14. Sumber kebenaran untuk arsitektur, desain, dan urutan kerja.
> Progress harian ada di [handoff.md](handoff.md). Blueprint jarang berubah, handoff sering.

---

## 1. Ringkasan Produk

**TT Rent Car** — aplikasi manajemen rental mobil untuk **pemilik/admin rental**.
TT singkatan dari **Tampa Taruno**, nama pemiliknya.
Bentuk: **PWA mobile-first** (bisa di-install ke home screen HP, jalan di browser mana pun).

Referensi visual: 10 screenshot dashboard "Wheelzie" di folder `Reference/`.
Referensi itu **desktop web admin**. Blueprint ini menerjemahkan setiap layarnya ke pola mobile — lihat §6.

### Keputusan terkunci

| Aspek | Keputusan |
|---|---|
| Platform | PWA mobile-first, installable, responsive sampai desktop |
| Pengguna | Admin/pemilik rental saja (single role) |
| Data | Mock data lokal (seed JSON + localStorage), backend menyusul |
| Bahasa | Dwibahasa ID/EN via i18next, bisa ganti di Settings |
| Mata uang | IDR tunggal, format ikut locale (`Rp 350.000` / `IDR 350,000`) |
| Scope MVP | 10 layar penuh |
| Peta | Leaflet + OpenStreetMap (gratis, tanpa API key) |
| Auth | Login mock, session di localStorage |

---

## 2. Tech Stack

| Kebutuhan | Pilihan | Alasan |
|---|---|---|
| Build | Vite 6 | SPA murni, tanpa SSR, dev server cepat |
| UI | React 19 + TypeScript | Standar, ekosistem chart/map lengkap |
| Routing | React Router v8 | Nested layout untuk shell + tab |
| Styling | Tailwind CSS v4 (`@theme` CSS variables) | Token desain langsung jadi utility |
| State | Zustand + persist middleware | Ringan, tanpa boilerplate, sinkron localStorage |
| Chart | Recharts | Composable, cukup untuk area/bar/diverging/donut/sparkline |
| Peta | react-leaflet + leaflet + tile OSM | Gratis, tanpa API key |
| Ikon | lucide-react | Gaya garis tipis, mirip referensi |
| i18n | i18next + react-i18next | Deteksi bahasa, lazy namespace |
| Tanggal | date-fns + locale `id`/`enUS` | Tree-shakeable, format per locale |
| Font | `@fontsource-variable/plus-jakarta-sans` | Geometric sans, buatan Indonesia, mirip referensi, self-hosted (offline-safe) |
| PWA | vite-plugin-pwa (Workbox) | Manifest + service worker + precache |
| Form | react-hook-form + zod | Validasi tipe-aman untuk form Add/Edit |

**Tanpa** komponen UI pihak ketiga (MUI/Chakra/shadcn). Komponen dibangun sendiri agar palet maroon-emas tidak dilawan tema bawaan library.

**Catatan offline:** semua aset di-precache dan jalan offline **kecuali** tile peta Leaflet yang butuh internet. Layar Tracking punya fallback state saat offline (§6.10).

---

## 3. Design System

### 3.1 Warna inti

| Nama | Hex | Peran |
|---|---|---|
| Deep Marble Red | `#7B0E0E` | Primary — CTA, aksen aktif, nilai negatif di chart |
| Graphite Black | `#1A1A1A` | Ink — teks utama, fill chart, badge status solid |
| Antique Gold | `#CDBA8D` | Secondary — highlight, border aktif, kategori chart |
| Cool Slate Gray | `#6D6D6D` | Muted — teks sekunder, ikon nonaktif |
| Optical White | `#FFFFFF` | Surface — kartu, sheet, app bar |

### 3.1b Logo

Sumber: `logo.jpeg` di akar repo — siluet mobil dengan monogram TT.
Warna terukur dari artwork: maroon `#6B0D0D`, emas `#CCB585`, navy `#222E43`, aksen merah `#D7414C`.

Emas dan maroon logo praktis sama dengan palet aplikasi. **Navy `#222E43` adalah warna yang
tidak ada di sistem** — palet aplikasi memakai Graphite Black `#1A1A1A` yang netral murni.
Perbedaannya dibiarkan: palet lima warna itu spesifikasi awal dan sudah dipakai di seluruh
badge, chart, dan teks. Menukar graphite jadi navy akan merambat ke semua layar dan
mengubah hasil validasi seri chart yang sudah lolos.

Logo **selalu tampil di atas putih.** Bidang putih di dalamnya menanggung bentuk bodi mobil;
kalau dibuat transparan lalu ditaruh di atas maroon, huruf T maroon lenyap. Di layar login
logo dibingkai kartu putih.

### 3.2 Ramp turunan

5 warna tidak cukup untuk surface, border, hover, disabled, dan seri chart. Ramp ini diturunkan dari warna inti — nilai base ditandai `←`.

```css
/* maroon */
--maroon-50:#FDF3F3; --maroon-100:#FAE3E3; --maroon-200:#F3C7C7;
--maroon-300:#E79E9E; --maroon-400:#D46F6F; --maroon-500:#B93F3F;
--maroon-600:#9C2020; --maroon-700:#7B0E0E; /* ← base */
--maroon-800:#630C0C; --maroon-900:#4A0909; --maroon-950:#2C0505;

/* graphite */
--graphite-50:#F6F6F6; --graphite-100:#EDEDED; --graphite-200:#DCDCDC;
--graphite-300:#BDBDBD; --graphite-400:#989898; --graphite-500:#7C7C7C;
--graphite-600:#656565; --graphite-700:#525252; --graphite-800:#3A3A3A;
--graphite-900:#1A1A1A; /* ← base */ --graphite-950:#0F0F0F;

/* gold */
--gold-50:#FBF9F4; --gold-100:#F6F1E6; --gold-200:#EDE4CE;
--gold-300:#E1D2AE; --gold-400:#CDBA8D; /* ← base */
--gold-500:#BCA36C; --gold-600:#A88C54; --gold-700:#8B7145;
--gold-800:#715C3C; --gold-900:#5D4C34;

/* slate */
--slate-50:#F7F7F7; --slate-100:#F0F0F0; --slate-200:#E3E3E3;
--slate-300:#CFCFCF; --slate-400:#A3A3A3; --slate-500:#6D6D6D; /* ← base */
--slate-600:#5C5C5C; --slate-700:#4A4A4A; --slate-800:#3D3D3D; --slate-900:#2E2E2E;
```

### 3.3 Token semantik

```css
--color-primary:        var(--maroon-700);
--color-primary-hover:  var(--maroon-800);
--color-primary-soft:   var(--maroon-50);
--color-accent:         var(--gold-400);
--color-accent-soft:    var(--gold-100);
--color-ink:            var(--graphite-900);
--color-ink-soft:       var(--graphite-700);
--color-muted:          var(--slate-500);
--color-surface:        #FFFFFF;
--color-canvas:         #FAF8F5;  /* off-white hangat, pengganti biru-abu referensi */
--color-border:         #EDE9E2;  /* border hangat, senada emas */
--color-border-strong:  var(--slate-200);
```

`--color-canvas` sengaja hangat (bukan `#F5F8FC` biru-abu seperti referensi) supaya maroon dan emas duduk di keluarga warna yang sama.

### 3.4 Status → warna

Palet tidak punya hijau/biru, jadi status dipetakan ulang. Setiap status **wajib** punya ikon pendamping, tidak boleh dibedakan hanya lewat warna (aksesibilitas).

| Makna | Contoh label | Background | Teks | Ikon |
|---|---|---|---|---|
| Positif / selesai | Available, Completed, Returned, On Duty | `--graphite-900` | `#FFFFFF` | `check-circle` |
| Menunggu / perhatian | Pending, Awaiting, Maintenance, Half-Day Leave | `--gold-100` | `--gold-900` | `clock` |
| Negatif / kritis | Overdue, Cancelled, Sick Leave | `--maroon-50` | `--maroon-700` | `alert-circle` |
| Netral / mati | Unavailable, Draft | `--slate-100` | `--slate-700` | `minus-circle` |
| Sedang berjalan | Ongoing, On Trip | `--maroon-700` | `#FFFFFF` | `activity` |

### 3.5 Seri chart

Urutan tetap, dipakai konsisten di semua chart. **Urutan ini hasil validator, bukan selera** —
menyilang keluarga warna (maroon → emas → netral) supaya pasangan bersebelahan tetap terbedakan.

```
1. #7B0E0E  maroon-700   (seri utama / pendapatan)
2. #CDBA8D  gold-400     (kategori ke-2)
3. #1A1A1A  graphite-900 (seri pembanding / batal)
4. #E79E9E  maroon-300   (kategori ke-4)
5. #8B7145  gold-700     (kategori ke-5)
6. #A3A3A3  slate-400    (kategori ke-6)
```

Hasil `validate_palette.js` (mode terang, 6 slot):

| Cek | Hasil |
|---|---|
| Pemisahan CVD | **LOLOS** — pasangan terburuk `#A3A3A3`↔`#8B7145` ΔE 16,2 (deutan) · 16,0 (tritan) |
| Batas penglihatan normal | **LOLOS** — ΔE 16,7, di atas ambang 15 |
| Kontras vs permukaan | PERINGATAN — emas, maroon-300, slate di bawah 3:1 |
| Pita kecerahan · lantai kroma | GAGAL — bawaan merek, lihat di bawah |

Dua kegagalan yang tersisa **melekat pada palet merek** dan tidak bisa diperbaiki tanpa keluar
dari lima warna yang ditetapkan: graphite dan slate memang akromatik, emas memang berkroma rendah.
Keduanya memengaruhi keselarasan visual, bukan keterbedaan — dan keterbedaan sudah lolos.

Peringatan kontras diwajibkan ditebus dengan label kasatmata atau tampilan tabel. Itu sebabnya
**setiap donut wajib memakai `ChartLegend` bernilai** (nama + persen + nominal): legendanya
sekaligus berfungsi sebagai tabel angka.

Urutan lama (maroon → graphite → emas → slate) jatuh ke ΔE 2,4 pada protanopia — **jangan
dikembalikan**. Kalau butuh seri ke-7: jangan bikin warna baru; gabungkan sisanya jadi "Lainnya",
pecah jadi beberapa chart kecil, atau tambah pembeda selain warna.

Grid line `--color-border`, sumbu `--color-muted` 11px, tooltip surface putih + shadow `md` + radius `12px`.
Garis 2px, ujung batang membulat 4px menempel garis nol, jarak 2px antar batang bersebelahan.

### 3.6 Tipografi

Plus Jakarta Sans Variable. Skala mobile:

| Token | Size/Line | Weight | Pakai untuk |
|---|---|---|---|
| `display` | 28/34 | 700 | Angka KPI besar |
| `h1` | 22/28 | 600 | Judul layar |
| `h2` | 18/24 | 600 | Judul section, nama unit |
| `h3` | 16/22 | 600 | Judul kartu |
| `body` | 15/22 | 400 | Teks isi |
| `body-sm` | 13/18 | 400 | Baris sekunder di kartu |
| `caption` | 11/16 | 500 | Label tabel, uppercase, tracking `0.04em` |

Angka pakai `font-variant-numeric: tabular-nums` agar kolom harga rata.

### 3.7 Bentuk & elevasi

```
radius: sm 8px · md 12px · lg 16px · xl 20px · pill 9999px
spacing: kelipatan 4px, gutter layar 16px
shadow-sm: 0 1px 2px rgba(26,26,26,.04)
shadow-md: 0 1px 2px rgba(26,26,26,.04), 0 8px 24px rgba(26,26,26,.06)
shadow-sheet: 0 -8px 32px rgba(26,26,26,.12)
```

Kartu: `bg-surface` + `radius-lg` + `shadow-md` + border `1px --color-border`.

### 3.8 Aksesibilitas (aturan mengikat)

- `#CDBA8D` di atas putih = kontras **1.9:1**. **Dilarang** untuk teks. Hanya fill, border, chart, ikon dekoratif. Teks di atas emas pakai `--gold-900`.
- `#7B0E0E` di atas putih = ~10:1 ✓. Putih di atas `#7B0E0E` = ~10:1 ✓.
- **Jangan** tumpuk `#7B0E0E` di atas `#1A1A1A` (kontras ~1.6:1). Kalau perlu berdampingan, sisipkan border emas atau jarak putih.
- `#6D6D6D` di atas putih = ~5.1:1 ✓ AA teks normal. Untuk teks <14px naikkan ke `--slate-700`.
- Target sentuh minimal **44×44px**.
- Semua state punya ikon, tidak hanya warna.
- Fokus ring: `2px solid --maroon-700`, offset `2px`.
- Hormati `prefers-reduced-motion`.

---

## 4. Arsitektur Folder

```
tt-rent-car/
├─ public/
│  ├─ manifest.webmanifest
│  ├─ icons/            # 192, 512, maskable, apple-touch
│  └─ cars/             # foto unit (placeholder)
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx           # router
│  ├─ styles/
│  │  ├─ theme.css      # @theme Tailwind + token §3
│  │  └─ base.css       # reset, font, safe-area
│  ├─ app/
│  │  ├─ routes.tsx
│  │  └─ layouts/
│  │     ├─ AppShell.tsx    # AppBar + Outlet + BottomNav
│  │     └─ AuthLayout.tsx
│  ├─ components/
│  │  ├─ ui/            # Button Card Badge Sheet Input Select Avatar
│  │  │                 # ProgressBar Skeleton EmptyState Tabs Chip Toast
│  │  ├─ layout/        # AppBar BottomNav MoreSheet FilterSheet Fab
│  │  ├─ data/          # StatCard ListRowCard DataList Pagination SearchBar
│  │  └─ charts/        # AreaTrend BarSeries DivergingBars Donut Sparkline
│  ├─ features/
│  │  ├─ auth/  dashboard/  units/  bookings/  calendar/
│  │  ├─ clients/  drivers/  payments/  expenses/
│  │  ├─ tracking/  messages/  settings/
│  │  └─ (tiap folder: index.tsx, komponen lokal, hooks, types)
│  ├─ data/
│  │  ├─ seed/          # units.ts bookings.ts clients.ts drivers.ts
│  │  │                 # invoices.ts expenses.ts tracking.ts messages.ts
│  │  ├─ store/         # Zustand store per domain
│  │  └─ repo.ts        # API tunggal — satu-satunya titik ganti ke backend
│  ├─ i18n/
│  │  ├─ index.ts
│  │  └─ locales/{id,en}/{common,nav,dashboard,units,...}.json
│  ├─ lib/
│  │  ├─ format.ts      # formatCurrency formatDate formatKm
│  │  ├─ status.ts      # peta status → token warna + ikon
│  │  └─ hooks/         # useMediaQuery useSheet useDebounce
│  └─ types/            # model domain
├─ blueprint.md
├─ handoff.md
└─ Reference/           # 10 PNG referensi
```

**Aturan `repo.ts`:** semua layar mengambil data lewat `repo.*`. Ganti ke backend nanti = tulis ulang isi `repo.ts` saja, komponen tidak disentuh.

---

## 5. Model Data

```ts
type UnitStatus = 'available' | 'unavailable' | 'maintenance';
type BookingStatus = 'ongoing' | 'returned' | 'cancelled' | 'upcoming';
type PaymentStatus = 'paid' | 'pending' | 'overdue';
type DriverStatus = 'on-duty' | 'sick-leave' | 'half-day-leave' | 'off';
type TripStatus = 'on-trip' | 'returned';

interface Unit {
  id: string; name: string; brand: string;
  type: 'sedan' | 'suv' | 'hatchback' | 'mpv' | 'pickup';
  pricePerDay: number;            // IDR
  status: UnitStatus; stock: number;
  transmission: 'automatic' | 'manual';
  seats: number; fuel: 'petrol' | 'diesel' | 'hybrid' | 'electric';
  plate: string; images: string[];
  aboutKey: string;               // kunci i18n per tipe unit
  specs: { rangeKm: number; topSpeedKmh: number; accelerationSec: number };  // angka, satuan dirender
  featureKeys: string[];          // kunci i18n
  totalKmThisYear: number;
  monthlyKm: { monthIndex: number; km: number }[];  // 0–11, nama bulan dirender per locale
}

interface Booking {
  id: string; code: string;       // BK-TT1001
  unitId: string; clientId: string; driverId: string | null;
  bookingDate: string; startDate: string; endDate: string;  // ISO
  pickupTime: string; returnTime: string;   // `HH:mm`, dipakai kalender
  days: number; amount: number;
  paymentStatus: PaymentStatus; status: BookingStatus;
}

interface Client {
  id: string; name: string; email: string; phone: string;
  address: string; avatar: string; points: number;
  // Legalitas penyewa wajib tercatat, lengkap dengan nomornya.
  documents: { id: string; type: 'ktp' | 'sim' | 'passport' | 'other'; number: string }[];
}

interface Driver {
  id: string; name: string; email: string; phone: string;
  address: string; avatar: string; status: DriverStatus;
  workHours: number; performance: number;          // 0–5
  schedule: { date: string; clientId: string; time: string; unitId: string }[];
}

interface Invoice {
  id: string; code: string;       // INV-TT1001
  bookingId: string; clientId: string; unitId: string;
  ratePerDay: number; days: number; amount: number;
  dueDate: string; status: 'completed' | 'awaiting' | 'overdue';
}

interface Expense {
  id: string; titleKey: string;   // kunci i18n, bukan teks
  category: 'maintenance' | 'salary' | 'fuel' | 'insurance' | 'supplies' | 'marketing';
  quantity: number; amount: number; date: string;
  status: 'completed' | 'pending';
}

interface TrackingSession {
  id: string; bookingId: string; clientId: string; unitId: string;
  status: TripStatus; startDate: string; endDate: string;
  tripMinutes: number; distanceKm: number;
  route: [number, number][];      // [lat,lng] polyline
  current: [number, number];
}
```

Seed: 12 unit, **90 booking**, 16 klien, 11 driver, 30 expense, 9 sesi tracking, 8 percakapan,
9 pengingat, 12 aktivitas. Invoice **diturunkan** dari booking non-batal, jadi jumlahnya 80.
Rute tracking pakai koordinat **Jakarta** (bukan Los Angeles seperti referensi).

Data dibangkitkan dengan PRNG deterministik (`createRandom`) supaya isinya sama persis di setiap
pemasangan baru. Tanggal berjangkar ke hari ini, jadi data selalu terlihat aktual.

**Durasi sewa diikat kelas harga.** Unit ≥ Rp 1,5 jt/hari maksimal 3 hari, ≥ Rp 800 rb/hari
maksimal 7 hari. Tanpa batas ini satu Alphard 14 hari (Rp 35 jt) menelan seluruh pendapatan
bulan itu dan membuat delta KPI melonjak ratusan persen. Mobil mewah disewa harian untuk acara.

**Aktivitas dibangun dari beberapa jenis kejadian, bukan dipetakan dari status booking.**
Pemetaan satu-satu membuat hampir semua baris berbunyi "belum lunas". Sekarang 3 kejadian
per jenis: mulai sewa, unit kembali, sewa selesai, pembayaran tertunda.

**Tanggal booking disebar berlapis, bukan acak rata.** Acak rata di rentang 8 bulan hanya
menyisakan satu sewa berjalan — dasbor jadi terlihat mati. Lapisannya: 8 sewa dipaksa sedang
berjalan (8 dari 12 unit terpakai, utilisasi wajar), 10 akan datang, sisanya riwayat sampai
240 hari ke belakang untuk mengisi chart tren. Hasilnya kira-kira 9 berjalan · 10 akan datang ·
61 kembali · 10 batal.

Satu pengecualian aturan §8.1: isi percakapan (`Conversation.preview`) disimpan sebagai teks
harfiah, bukan kunci i18n — itu konten dari klien, bukan teks antarmuka, dan pesan asli
memang tidak diterjemahkan.

---

## 6. Peta Layar (Desktop → Mobile)

### Pola navigasi global

Referensi punya sidebar 9 item + top bar. Di mobile:

- **Bottom nav 5 tab:** Beranda · Booking · **Klien** · Kalender · Lainnya
- **Lainnya** buka bottom sheet: **Unit**, Sopir, Pembayaran, Pengeluaran, Pelacakan, Pesan, Pengaturan, Keluar

Klien menempati tab utama, unit dipindah ke sheet: alur harian rental berputar di sekitar
penyewa — mendaftarkan, mencari, mengecek riwayatnya — sedangkan data unit relatif jarang
disentuh setelah armada terdaftar.
- **App bar** tinggi 56px: judul kiri; kanan ikon search, notifikasi (dot), avatar
- **Tabel desktop → kartu bertumpuk.** Tiap baris jadi kartu: identitas kiri, nilai kanan, badge status, tap masuk detail. Tidak ada scroll horizontal.
- **Filter/sort → bottom sheet**, bukan dropdown inline
- **Aksi tambah → FAB** kanan bawah (di atas bottom nav)
- **Pagination → infinite scroll** + tombol "Muat lebih banyak"
- Hormati `env(safe-area-inset-*)` untuk notch dan home indicator
- ≥768px: bottom nav berubah jadi sidebar, kartu balik jadi tabel (progressive enhancement, bukan prioritas MVP)

### 6.1 Dashboard
Referensi: 4 KPI · area chart · bar chart · donut · tabel · rail kanan.
Mobile, urutan vertikal:
1. Sapaan + tanggal
2. KPI: 2×2 grid kompak (Pendapatan, Booking Baru, Unit Disewa, Unit Tersedia) + delta % dengan panah
3. **Earnings Summary** — area chart maroon, selector periode jadi chip scroll horizontal
4. **Rent Status** — donut + legenda vertikal (Disewa / Menunggu / Batal)
5. **Bookings Overview** — bar chart, bar aktif maroon, sisanya graphite
6. **Cek Ketersediaan** — kartu form (tipe mobil, tanggal, jam) + tombol Cek full-width
7. **Tipe Mobil** — kartu scroll horizontal + progress bar emas
8. **Booking Terbaru** — 5 kartu + link "Lihat semua"
9. **Pengingat** — kartu list
10. **Aktivitas Terbaru** — timeline dikelompokkan Hari Ini / Kemarin

### 6.2 Bookings
1. Chip filter status scroll horizontal dengan hitungan (Semua / Akan Datang / Berjalan / Kembali / Batal)
2. KPI 2×2 + sparkline (akan datang, menunggu bayar, dibatalkan, selesai)
3. Diverging bar chart (Kembali maroon ke atas, Batal graphite ke bawah)
4. Search (kode, klien, unit) + tombol filter → sheet (tipe mobil, status pembayaran, urutan)
5. List `BookingRow`: kode + kedua badge di baris atas · klien · unit · rentang tanggal + nominal
6. Tap baris → sheet Detail Booking dengan aksi **Tandai Lunas** dan **Batalkan Booking**
7. FAB "Tambah Booking" → form sheet tervalidasi

Pemilihan klien di form booking pakai **pencarian**, bukan dropdown: daftar klien tumbuh
terus, dan menggulir puluhan nama di dalam `<select>` tidak masuk akal. Ketik nama, email,
atau telepon; hasil muncul maksimal 6 baris. Setelah dipilih, klien tampil sebagai kartu
dengan tombol ganti.

Kalau pencarian nihil, muncul tombol **Tambah Klien Baru** yang membuka form klien
langsung di tempat. Isian booking tidak hilang — sheet booking hanya disembunyikan
(`open={open && !clientFormOpen}`), komponennya tetap di pohon React. Klien yang baru
tersimpan otomatis terpilih lewat callback `onCreated`.

Status booking baru **dihitung dari tanggal**, tidak dipilih pengguna — aturan yang sama dengan seed.
Nominal dihitung dari `unit.pricePerDay × durasi`, tidak diketik manual.

### 6.3 Units
1. Search (nama unit atau plat) + tombol filter
2. Chip status scroll horizontal dengan hitungan: semua / tersedia / perawatan / tidak tersedia
3. Sheet filter: tipe mobil (pilih banyak) + urutan (nama / termurah / termahal)
4. Grid 1 kolom (2 kolom ≥480px). Kartu: foto unit, nama + tipe, harga/hari kanan atas, badge status + stok + plat, 3 chip spek (transmisi/kursi/bahan bakar), tombol Pilih full-width
5. FAB "Tambah Unit"

Toggle grid/list dari referensi **dibuang**: di lebar 375px hanya ada satu tata letak yang masuk akal,
jadi togglenya cuma menambah kontrol tanpa menambah pilihan nyata.

### 6.4 Unit Details
1. Tombol kembali di app bar, galeri geser + titik indikator (titik aktif memanjang jadi pil)
2. Tipe · Nama · badge status + stok + plat · harga/hari
3. Tombol Edit / Hapus (ikon). Hapus wajib lewat sheet konfirmasi yang menyebut nama dan plat unit
4. Tentang
5. Spesifikasi — grid 2 kolom ikon+label, satuan dirender dari angka mentah
6. Fitur — checklist 2 kolom, centang maroon
7. Aktivitas — area chart km 12 bulan (`xAxisInterval={1}`), total tahun ini
8. Pengingat unit ini

**Foto unit** diunggah lewat form, maksimal 4 per unit. Gambar dikecilkan ke sisi terpanjang
900px dan dijadikan JPEG data URI sebelum disimpan. Pengecilan ini bukan penghalusan: foto
disimpan di localStorage bersama data unit dan kuotanya cuma ~5 MB — satu foto kamera 4 MB
akan langsung memenuhinya. Foto pertama dipakai sebagai gambar kartu, urutannya bisa diubah.
Unit tanpa foto jatuh ke `placeholder.svg`.

Strip thumbnail dari referensi **dibuang**: fotonya sama dengan galeri utama, jadi hanya
menggandakan hal yang sama sambil memakan tinggi layar. Titik indikator sudah cukup.

### 6.5 Calendar
Week timegrid desktop tidak muat di mobile.
1. Header: panah minggu mundur/maju + judul bulan. Judul mengikuti **tanggal terpilih**,
   bukan awal minggu — minggu yang menyeberang bulan (31 Agu – 6 Sep) akan salah label
2. **Strip tanggal horizontal** 7 hari + titik penanda (emas = serah unit, maroon = pengembalian).
   Panah mengganti minggu dan memindahkan pilihan ke hari yang sama, bukan reset ke Senin
3. Tombol "Hari ini" + hitungan jadwal
4. Tab: Semua · Pickup · Return
5. **Agenda hari terpilih** — daftar urut jam: jam, pil jenis acara, klien, unit, kode booking
6. Legenda titik di bawah — titik di strip dibedakan warna saja, jadi legendanya wajib
7. Tap acara → sheet Detail Jadwal + tombol Lihat Unit

Satu booking menghasilkan **dua** acara: serah unit di `startDate`, pengembalian di `endDate`.
Booking batal dilewati. Acara dibangun `useMemo` dari `useBookingsDetailed()`, tidak disimpan di store.

Garis aksen kiri berwarna (rencana awal) **dibuang**: tiap baris sudah punya pil berlabel
"Serah unit"/"Pengembalian", jadi garis itu mengulang informasi yang sama tanpa menambah apa pun.

### 6.6 Clients
1. Search + FAB "Tambah Klien"
2. Kartu klien: avatar, nama + email, chip dokumen (KTP/SIM/Paspor), poin di badge emas
3. Tap → sheet detail: kontak, alamat, **dokumen legalitas beserta nomornya**,
   riwayat booking, tombol Ubah/Hapus
4. Form tambah/ubah wajib memuat **minimal satu dokumen legalitas** —
   KTP, SIM, Paspor, atau dokumen lain, masing-masing dengan nomor. Barisnya bisa
   ditambah dan dihapus; baris terakhir tidak bisa dihapus supaya syaratnya terjaga

Rental tidak boleh menyerahkan unit tanpa identitas penyewa tercatat, jadi validasinya
di tingkat skema, bukan sekadar anjuran di UI.

Tiap dokumen bisa dilampiri **foto**, diambil langsung dari kamera (`capture="environment"`
membuka kamera belakang di HP) atau dipilih dari galeri. Foto dokumen dikecilkan ke 1400px,
lebih longgar daripada foto unit yang 900px — NIK dan nomor SIM harus tetap terbaca saat
diperbesar.

⚠️ **Foto dokumen adalah data identitas sensitif** dan saat ini tersimpan polos sebagai
data URI di `localStorage`. Siapa pun yang memegang perangkat, atau satu celah XSS, bisa
membacanya. Cukup untuk demo; sebelum dipakai sungguhan wajib pindah ke penyimpanan
terenkripsi di sisi server dengan kontrol akses.

### 6.7 Drivers
1. Search + chip filter status
2. Kartu driver: avatar, nama, telepon, badge status
3. Tap → halaman detail: header profil, kontak, Jam Kerja + Performa (2 kartu), mini calendar bulanan (tanggal bertugas terisi graphite), list Jadwal
4. Tombol Pesan + Edit

### 6.8 Payments
1. 3 KPI horizontal scroll: Selesai · Menunggu · Terlambat (nominal + jumlah invoice + delta)
2. Search + rentang tanggal + filter status
3. Kartu invoice: kode + klien · unit · tarif/hari × durasi · nominal · jatuh tempo · badge status
4. Tap → sheet detail invoice + tombol Unduh PDF (stub)
5. FAB "Buat Invoice"

### 6.9 Expenses
1. Kartu Saldo (besar, maroon) + Pemasukan / Pengeluaran (2 kartu kecil)
2. **Cashflow** — dual line: Pemasukan graphite, Pengeluaran maroon
3. **Rincian Pengeluaran** — donut + list kategori (persen, nominal, dot warna seri)
4. Transaksi Terbaru — kartu + filter + tombol Unduh
5. FAB "Tambah Pengeluaran"

### 6.10 Tracking
Panel bawah **menempel**, bukan dialog: peta di belakangnya harus tetap bisa digeser
dan di-zoom, jadi `Sheet` dipakai dengan `modal={false}` dan `bottomOffset` setinggi
bottom nav. Peta dikurung `relative isolate z-0` — pane internal Leaflet mencapai
z-index 800 dan tanpa isolasi akan menimpa panel.

1. Peta Leaflet full-width, tinggi 55vh. Marker mobil maroon + polyline rute graphite
2. **Bottom sheet 3 posisi** (peek 96px / setengah / penuh):
   - Peek: unit terpilih + status + jarak
   - Setengah: Rent Info (driver, tanggal, waktu tempuh, jarak) + tombol Kirim Pesan
   - Penuh: search + list semua unit (foto, klien, unit, badge On Trip/Returned)
3. Tap unit di list → peta fly-to
4. **Offline:** tile gagal → tampilkan placeholder + pesan "Peta butuh koneksi internet", data Rent Info tetap muncul

### 6.11 Messages
List percakapan (avatar, nama, cuplikan, waktu relatif, badge belum dibaca) → route
`/messages/:id` berisi chat gelembung. Klien rata kiri berlatar slate, admin rata kanan
berlatar maroon. Membuka percakapan menandai `unread: 0`. Mengirim pesan menambah
`chatMessages` sekaligus memperbarui cuplikan percakapan. Mock, tanpa realtime.

### 6.12 Settings
Bahasa (ID/EN), format mata uang, sakelar notifikasi, **atur ulang data contoh**
(destruktif, wajib sheet konfirmasi), tentang aplikasi, logout.

Preferensi disimpan di store terpisah `ttrc:prefs` — **bukan** koleksi data, supaya
`repo.resetAll()` tidak ikut menghapus pilihan pengguna.

### 6.13 Login (mock)
Layar penuh: logo TT Rent Car di atas latar maroon dengan aksen emas, kartu putih naik dari bawah, field email + password, tombol masuk. Kredensial dummy ditampilkan di layar. Session tersimpan di localStorage.

---

## 7. Fase Kerja

Tiap fase = satu unit kerja yang bisa diverifikasi sendiri. Centang di [handoff.md](handoff.md).

| # | Fase | Isi | Selesai kalau |
|---|---|---|---|
| 0 | Scaffold | Vite+React+TS, Tailwind v4, token §3, font, PWA manifest+SW, i18n, struktur folder | `npm run dev` jalan, halaman kosong bertema |
| 1 | Design system | Button Card Badge Sheet Input Select Avatar ProgressBar Skeleton EmptyState Chip Tabs Toast | Halaman `/dev/kitchen-sink` menampilkan semua komponen × semua state |
| 2 | Shell + Auth | AppShell, AppBar, BottomNav, MoreSheet, FAB, safe-area, login mock, route guard | Bisa login, pindah 5 tab, buka More sheet |
| 3 | Data layer | Semua seed, tipe, Zustand store, `repo.ts`, `format.ts`, `status.ts` | `repo.*` mengembalikan data terketik untuk semua domain |
| 4 | Chart | AreaTrend, BarSeries, DivergingBars, Donut, Sparkline pakai seri §3.5 | Tiap chart render dengan data seed + tooltip |
| 5 | Dashboard | Layar §6.1 lengkap | Semua 10 section tampil dengan data asli seed |
| 6 | Units | List §6.3 + Detail §6.4 | Filter jalan, tap kartu masuk detail, carousel jalan |
| 7 | Bookings | Layar §6.2 + form tambah/edit | CRUD booking mengubah seed store dan bertahan setelah reload |
| 8 | Calendar | Layar §6.5 | Strip tanggal, agenda, sheet detail jalan |
| 9 | Clients + Drivers | §6.6 + §6.7 | CRUD klien, detail driver + mini calendar jalan |
| 10 | Payments + Expenses | §6.8 + §6.9 | Kedua chart + kedua list + CRUD jalan |
| 11 | Tracking | §6.10 | Peta render, marker+rute tampil, sheet 3 posisi jalan, fallback offline jalan |
| 12 | Messages + Settings | §6.11 + §6.12 | Ganti bahasa mengubah seluruh UI seketika |
| 13 | Polish | Audit a11y semua route, pisah bongkah, ikon login, bersih-bersih | Sapuan 14 route bersih di ID dan EN; offline produksi terbukti |

---

## 8. Aturan Konsisten

1. **Tanpa string keras.** Semua teks tampil lewat `t('namespace.key')`. Termasuk seed data (nama unit boleh literal, deskripsi tidak).
2. **Tanpa hex keras** di komponen. Selalu token dari §3.
3. **Uang lewat `formatCurrency()`.** Tidak pernah `Rp ${n}` manual.
4. **Tanggal lewat `formatDate()`** dengan locale aktif.
5. **Status lewat `getStatusToken(status)`** di `lib/status.ts`. Tidak pernah `if (status === 'paid') color = ...` di komponen.
6. **Data lewat `repo.*`.** Komponen tidak menyentuh seed atau localStorage langsung.
7. **Mobile dulu.** Tulis CSS untuk 360px, naikkan dengan `min-width`.
8. **Setiap list punya 3 state:** loading (skeleton), kosong (EmptyState + CTA), error.
9. Satu file komponen ≤200 baris. Lebih dari itu, pecah.
10. Aturan aksesibilitas §3.8 mengikat, bukan saran.
11. **Pakai ulang `@/components/ui`.** Jangan menulis tombol, kartu, badge, atau sheet baru dari nol.
    Kalau varian yang dibutuhkan belum ada, tambahkan ke komponen yang sudah ada, bukan bikin saingannya.
    Gabungkan class lewat `cn()` supaya override dari luar menang atas default.
12. **Jangan gabungkan `safe-*` dengan `p-*` di elemen yang sama.** Keduanya menulis properti padding
    yang sama, dan `safe-*` (0px di layar tanpa notch) menimpa padding desain. Untuk elemen yang butuh
    keduanya pakai `gutter` (16px + safe area) atau `gutter-lg` (24px + safe area).
13. **CSS baru wajib di-import dari `theme.css`**, bukan dari `main.tsx`. Direktif `@utility` dan `@layer`
    hanya diproses Tailwind kalau berada di entry CSS yang sama dengan `@import "tailwindcss"`.
    File CSS lepas akan gagal diam-diam — `@utility` jadi CSS tidak valid dan dibuang browser.

---

## 8b. Catatan Performa

- **`Sparkline` ditulis sebagai SVG langsung, bukan lewat Recharts.** `StatCard` dipakai di
  layar tanpa chart lain (Payments), dan menariknya lewat Recharts berarti memuat ~390 KB
  hanya untuk garis 72×28.
- **Impor dari path modul, bukan barrel, kalau barrel-nya berat.** `StatCard` mengimpor
  `@/components/charts/Sparkline` langsung agar Payments tidak ikut menarik bongkah chart.
- **Route dimuat malas semuanya**; shell dan login tetap eager. Bongkah pertama ~283 KB.
- **Halaman `/dev` hanya ada di mode dev.** `lazy()`-nya dipanggil di dalam cabang
  `import.meta.env.DEV` — kalau berdiri di lingkup modul, Rollup tetap membangun bongkahnya.

## 9. Di Luar Scope MVP

Dicatat supaya tidak menyelinap masuk:

- Backend nyata, autentikasi nyata, multi-user
- Aplikasi sisi pelanggan / booking publik
- Payment gateway
- GPS realtime (rute tracking adalah polyline statis dari seed)
- Push notification
- Ekspor PDF/Excel (tombol ada, aksi stub)
- Dark mode (token sudah siap, implementasi menyusul)
- Unit test (verifikasi manual per fase di MVP)
