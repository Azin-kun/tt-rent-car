# TT Rent Car — Handoff

> **Untuk sesi Claude baru: baca file ini dulu, lengkap. Jangan buka `Reference/*.png` kecuali diminta —
> 10 PNG itu ~120k token. Deskripsi setiap layar sudah ada di [blueprint.md](blueprint.md) §6.**
>
> `Reference/` **hanya ada di mesin lokal**, tidak ikut repo (mockup milik pihak ketiga).
> Setelah kloning bersih, folder itu tidak akan ada — dan memang tidak dibutuhkan.

Terakhir diperbarui: **2026-08-14** · Status: **MVP selesai — 13/13 fase**

Root proyek: `tt-rent-car/` (di dalam folder ini). Semua perintah dijalankan dari situ.

---

## 1. Konteks 30 Detik

PWA mobile-first untuk manajemen rental mobil, pengguna admin/pemilik saja.
**TT = Tampa Taruno**, nama pemilik rental (konstanta `DEMO_USER_NAME` di `src/data/store/auth.ts`).
Vite + React 19 + TS + Tailwind v4. Mock data lokal, dwibahasa ID/EN, mata uang IDR.
Referensi visual: dashboard "Wheelzie" (desktop) → diterjemahkan ke pola mobile.
Palet: maroon `#7B0E0E` · graphite `#1A1A1A` · emas `#CDBA8D` · slate `#6D6D6D` · putih `#FFFFFF`.

Rencana lengkap: [blueprint.md](blueprint.md). File ini hanya **status + cara lanjut**.

---

## 2. Status Fase

Sumber daftar fase: [blueprint.md](blueprint.md) §7.

| # | Fase | Status | Catatan |
|---|---|---|---|
| 0 | Scaffold | ☑ selesai | Vite 8 + React 19 + TS + Tailwind 4 + PWA + i18n. Terverifikasi di browser 375px |
| 1 | Design system | ☑ selesai | 13 komponen + `status.ts` + `cn.ts`. KitchenSink terverifikasi di 375px |
| 2 | Shell + Auth | ☑ selesai | Router v8, AppShell, BottomNav, MoreSheet, Fab, login mock. 12 route + `/dev` |
| 3 | Data layer | ☑ selesai | Tipe, `format.ts`, seed deterministik, 10 store persist, `repo.ts` |
| 4 | Chart | ☑ selesai | 5 chart + tooltip/legend bersama. Palet divalidasi ulang, route dipecah malas |
| 5 | Dashboard | ☑ selesai | 10 bagian lengkap, cek ketersediaan berfungsi nyata |
| 6 | Units + Detail | ☑ selesai | Cari, filter, urut, galeri, hapus berkonfirmasi |
| 7 | Bookings | ☑ selesai | CRUD nyata pertama: tambah tervalidasi, tandai lunas, batalkan |
| 8 | Calendar | ☑ selesai | Strip tanggal + agenda, model booking dapat jam serah/kembali |
| 9 | Clients + Drivers | ☑ selesai | CRUD klien penuh, detail sopir + jadwal |
| 10 | Payments + Expenses | ☑ selesai | Invoice + arus kas dua seri + CRUD pengeluaran |
| 11 | Tracking | ☑ selesai | Peta Leaflet, panel 3 snap menempel, fallback offline |
| 12 | Messages + Settings | ☑ selesai | Chat gelembung + kirim, prefs persist, reset data berkonfirmasi |
| 13 | Polish | ☑ selesai | Audit 14 route bersih, offline produksi terbukti, bongkah dirapikan |

Legenda: ☐ belum · ◐ jalan · ☑ selesai · ⚠ selesai dengan catatan

---

## 3. Lanjut Dari Sini

**MVP selesai.** Semua 13 fase blueprint sudah dikerjakan dan diverifikasi.

```bash
cd "/home/azin/Projects/Claude Workspace/Rent/tt-rent-car"
npm run dev
```

Kalau melanjutkan, ini yang tersisa — semuanya **di luar scope MVP** (blueprint §9),
jadi butuh keputusan pengguna dulu, bukan langsung dikerjakan:

1. **Backend nyata.** Ganti isi `src/data/repo.ts` saja; komponen tidak perlu disentuh.
   Bentuk API-nya sudah dipisah persis untuk ini.
2. **Autentikasi nyata** menggantikan login mock di `src/data/store/auth.ts`.
3. **Unggah foto ke penyimpanan berkas.** Sekarang foto disimpan sebagai data URI di
   localStorage — cukup untuk beberapa unit, tapi kuotanya ~5 MB. Armada besar butuh
   backend penyimpanan berkas.
4. **Dark mode.** Token sudah lengkap di `theme.css`; perlu langkah gelap sendiri yang
   divalidasi ulang terhadap permukaan gelap, bukan sekadar dibalik.
5. **Ekspor PDF/Excel** — tombolnya sudah ada dan sekarang cuma menampilkan toast.
6. **Unggah berkas dokumen legalitas.** Sekarang baru jenis dan nomor yang tercatat;
   foto/pindaian KTP dan SIM butuh penyimpanan berkas, jadi menunggu backend.
7. **Lighthouse resmi.** Manifest, service worker, dan offline sudah diverifikasi manual
   (lihat §9), tapi skor Lighthouse belum pernah dijalankan — butuh Chrome DevTools.

---

## 4. Perintah

Semua dari `tt-rent-car/`.

```bash
npm run dev
```

```bash
npm run typecheck
```

```bash
npm run build && npm run preview
```

Belum ada test di MVP — verifikasi manual per fase, kriteria "Selesai kalau" di blueprint §7.

Dev server juga bisa dijalankan Claude lewat `preview_start` dengan nama `tt-rent-car`
(sudah terdaftar di `.claude/launch.json`, port 5173).

**Catatan verifikasi browser** (tiga jebakan yang sudah memakan waktu, jangan terjebak lagi):

1. Kalau Browser pane tersembunyi, renderer berhenti menghitung style — `getComputedStyle`
   mengembalikan nilai basi setelah update React, dan `requestAnimationFrame` tidak pernah jalan
   (JS timeout 30s). Reload dulu sebelum membaca computed style, jangan pakai rAF.
2. Screenshot diambil pada DPR 2 tanpa diperkecil, jadi yang terlihat adalah **crop kiri-atas 2×**,
   bukan halaman utuh — gampang disalahartikan sebagai layout jebol. Untuk melihat utuh, jalankan
   `document.body.style.cssText = 'transform:scale(0.5);transform-origin:top left;width:375px'`
   lewat `javascript_tool`, screenshot, lalu kosongkan lagi. Ini murni visual, tidak menyentuh kode.
3. Buffer console **kumulatif lintas reload dan setiap pesan tampil dua kali**. Error lama dari sesi
   HMR bisa terlihat seperti bug baru. Uji dengan reload berulang: kalau jumlahnya tidak bertambah,
   itu entri basi.

---

## 5. Contekan (jangan buka blueprint untuk ini)

### Token warna
```
primary #7B0E0E · primary-hover #630C0C · primary-soft #FDF3F3
accent  #CDBA8D · accent-soft   #F6F1E6
ink     #1A1A1A · muted #6D6D6D
surface #FFFFFF · canvas #FAF8F5 · border #EDE9E2
```

### Status → gaya
```
positif  (Available/Completed/Returned/On Duty)  bg #1A1A1A  teks putih    ikon check-circle
menunggu (Pending/Awaiting/Maintenance)          bg #F6F1E6  teks #5D4C34  ikon clock
negatif  (Overdue/Cancelled/Sick Leave)          bg #FDF3F3  teks #7B0E0E  ikon alert-circle
netral   (Unavailable/Draft)                     bg #F0F0F0  teks #4A4A4A  ikon minus-circle
berjalan (Ongoing/On Trip)                       bg #7B0E0E  teks putih    ikon activity
```

### Seri chart (urutan tetap — hasil validator, jangan diubah)
```
#7B0E0E → #CDBA8D → #1A1A1A → #E79E9E → #8B7145 → #A3A3A3
maroon-700  gold-400  graphite-900  maroon-300  gold-700  slate-400
```
Dibaca lewat `--chart-1` … `--chart-6`, jangan hex langsung.
Urutan lama (maroon→graphite→emas→slate) jatuh ke ΔE 2,4 pada protanopia. Urutan ini ΔE 16,2.
Butuh seri ke-7? Gabungkan jadi "Lainnya" atau pecah jadi beberapa chart — jangan bikin warna baru.

### Chart

Semua dari `@/components/charts`:
```
AreaTrend      data[{label,value}] · formatValue · formatAxis · ariaLabel · seriesIndex
BarSeries      data[{label,value}] · highlightIndex (disorot maroon, sisanya graphite)
DivergingBars  data[{label,positive,negative}] — keduanya angka positif, arah diurus komponen
Donut          data[{label,value}] · formatPercent · centerLabel/centerValue · maks 6 irisan
Sparkline      values[] — dekoratif, aria-hidden, tanpa tooltip
ChartTooltip / ChartLegend   dipakai internal, boleh dipakai ulang
```
Aturan: angka lewat `useFormat()`, nama bulan dari `monthIndex` lewat `f.month()`,
animasi mati kalau `prefers-reduced-motion`, dan **setiap donut wajib pakai legenda bernilai**
(itu yang menebus peringatan kontras emas/slate).

`MultiAreaTrend` untuk dua seri atau lebih (dipakai arus kas). Legendanya otomatis —
untuk ≥2 seri identitas tidak boleh bergantung warna saja.

Dua prop `AreaTrend` yang gampang terlupa:
- `yAxisWidth` — naikkan untuk label mata uang (`Rp 60 jt` butuh 62, angka biasa cukup 52).
  Kalau label terlihat terpotong jadi `,000`, ini penyebabnya.
- `xAxisInterval={1}` — untuk 12 titik di layar sempit. Tanpa itu Recharts membuang label
  yang bertabrakan satu per satu dan hasilnya lompatan tak beraturan (Jan, Mar, Apr, …, Okt, Des).

### Pola saringan daftar

Sudah dipakai di Units, ikuti di layar berikutnya supaya konsisten:
- **Chip scroll horizontal** untuk saringan utama yang sering dipakai (status), lengkap dengan hitungan.
- **Sheet filter** untuk sisanya (tipe, urutan) — perubahan ditahan di draft, baru berlaku
  saat tombol Terapkan ditekan, dan draft diselaraskan ulang tiap sheet dibuka.
- Jangan menaruh saringan yang sama di dua tempat.
- **Nominal taruh di baris atas kartu, bukan kolom kanan.** Kolom kanan menyisakan lebar
  terlalu sempit dan baris meta (tarif, tanggal, durasi) pasti terpotong di 375px.
  Sudah kejadian dua kali: `BookingRow` di Fase 5, kartu invoice di Fase 10.
- Tombol filter berubah `variant` jadi `primary` saat filter aktif, dengan jumlah pilihan sebagai label.

### Form

Pola sudah ditetapkan di `BookingFormSheet` — ikuti untuk form berikutnya:
- `react-hook-form` + `zod` lewat `zodResolver`. Skema dibangun di dalam `useMemo(..., [t])`
  supaya pesan validasinya ikut bahasa aktif.
- `Select` dan komponen terkendali lain dibungkus `Controller`; `Input` biasa cukup `register`.
- Tombol simpan duduk di `footer` milik `Sheet`, memanggil `handleSubmit` yang sama dengan
  `onSubmit` form — jadi Enter di keyboard dan tap tombol berperilaku sama.
- Nilai turunan (total biaya) dihitung dari `watch()`, bukan disimpan sebagai field.
- Simpan lewat `repo.<koleksi>.add()`, lalu toast, lalu `reset()` dan tutup sheet.

**Uji setiap form dengan submit kosong dulu.** Kalau validasi bocor, data rusak akan
masuk ke store dan bertahan di localStorage.

Form tambah dan ubah pakai **satu komponen** — bedanya prop opsional (`client?`) dan
`reset()` di dalam `useEffect` yang jalan tiap sheet dibuka. Tanpa reset itu, mode ubah
menampilkan data klien yang dibuka sebelumnya.

Validasi email: pakai `z.string().refine(regex, pesan)`, **bukan** `.email()` —
API-nya berubah antar versi zod dan `.email()` sudah usang di v4.

Kamera langsung: `<input type="file" accept="image/*" capture="environment">`. Di HP membuka
kamera belakang; di desktop atribut itu diabaikan dan jatuh ke pemilih berkas, jadi sediakan
tombol galeri terpisah. Tidak perlu `getUserMedia` — izin dan pratinjaunya diurus sistem.

Unggah gambar lewat `compressImage(file, maxEdge)` di `@/lib/image` — **jangan** simpan berkas mentah.
Ukuran: `PHOTO_MAX_EDGE` 900px untuk foto unit, `DOCUMENT_MAX_EDGE` 1400px untuk dokumen
(NIK dan nomor SIM harus tetap terbaca saat diperbesar).
localStorage cuma ~5 MB; satu foto kamera sudah cukup untuk memenuhinya. Bungkus juga
pemanggilan `repo.*.add/update` dengan try/catch supaya kuota penuh muncul sebagai toast,
bukan kegagalan diam-diam.

Daftar berulang di dalam form (mis. dokumen legalitas klien) pakai `useFieldArray`.
Kalau minimalnya satu baris, nonaktifkan tombol hapus saat `fields.length === 1` —
jangan hanya mengandalkan pesan validasi setelah submit.

Sheet berlapis (detail membuka konfirmasi hapus): jangan menumpuk dua `Sheet` terbuka
sekaligus. Tutup yang di bawah lewat `open={!confirmOpen}` — dua backdrop bertumpuk
membuat Esc dan ketuk-latar mengenai sheet yang salah.

`Sheet` punya dua mode:
- **modal** (bawaan) — latar gelap, kunci scroll, rebut fokus, Esc menutup, ada tombol X.
- **`modal={false}`** — panel menempel: tanpa latar, tanpa kunci scroll, tanpa tombol X,
  Esc tidak menutup, dan pembungkusnya `pointer-events-none` supaya konten di belakang
  tetap bisa disentuh. Pakai `bottomOffset` supaya panel duduk di atas bottom nav.
  Dipakai layar Tracking.

**Widget peta atau apa pun yang punya z-index internal tinggi wajib dikurung**
`relative isolate z-0`. Pane Leaflet mencapai z-index 800 dan tanpa isolasi akan
menimpa `Sheet` (z-50) — panel terlihat hilang dan gagang tariknya tidak bisa disentuh.

### Bentuk
```
radius sm8 md12 lg16 xl20 pill9999 · gutter 16px · grid 4px
shadow-md: 0 1px 2px rgba(26,26,26,.04), 0 8px 24px rgba(26,26,26,.06)
```

### Larangan keras
- `#CDBA8D` **tidak boleh** jadi warna teks (kontras 1.9:1). Fill/border/chart saja.
- `#7B0E0E` **tidak boleh** ditumpuk langsung di atas `#1A1A1A`.
- Tidak ada hex keras di komponen — pakai token.
- CSS baru **wajib** di-`@import` dari `src/styles/theme.css`, bukan dari `main.tsx`.
  Di luar entry Tailwind, `@utility` gagal diam-diam (pernah kejadian di Fase 0: `tap` mati,
  tombol jadi 18px bukan 44px).
- Palet bawaan Tailwind sudah di-reset (`--color-*: initial`). `bg-blue-500` dsb. **tidak ada**.
- Elemen di dalam `flex` butuh `min-w-0` kalau isinya bisa lebih lebar dari jatahnya.
  `Input`/`Select` sudah punya. Kontrol `type="date"` dan `type="time"` bawaan browser
  punya lebar teks yang tidak bisa dikecilkan — **jangan tambahkan ikon** kalau dua-duanya
  berdampingan di 375px, pasti terpotong.
- **Jangan gabungkan `safe-*` dengan `p-*` di elemen yang sama** — keduanya menulis properti padding
  yang sama dan `safe-*` (0px tanpa notch) menang, padding desain hilang total. Pakai `gutter`
  (16px + safe area) atau `gutter-lg` (24px + safe area). Sudah kejadian di Fase 2: kartu login
  kehilangan seluruh padding kiri-kanan.
- Tidak ada string keras — pakai `t()`.
- Tidak ada `Rp ${n}` manual — pakai `formatCurrency()`.
- Komponen tidak akses seed/localStorage langsung — lewat `repo.*`.

### Komponen siap pakai

Semua dari `@/components/ui` (satu barrel). Jangan bikin ulang.

```
Button        variant primary|secondary|ghost|danger · size sm|md · loading · icon · fullWidth
IconButton    wajib prop `label` (nama untuk screen reader)
Card          + CardHeader{title,subtitle,action} + CardBody + CardFooter
Badge         <Badge status="paid"/> otomatis label+warna+ikon · atau tone+children untuk non-status
StatusDot     titik + label, untuk baris padat
Avatar        src|inisial fallback · size sm|md|lg · status (titik nada)
Chip          filter scroll horizontal · selected · count
Tabs          segmented control, role=radiogroup, generik atas tipe value
Input         label hint error icon, useId otomatis, aria-describedby
Select        <select> asli (picker bawaan HP) + chevron
ProgressBar   value max label showValue barClassName
Skeleton      + SkeletonCard + SkeletonList{count}
EmptyState    + ErrorState{onRetry}
Sheet         open onClose title snapPoints[] footer · tarik-snap, Esc, scroll lock, restore fokus
ToastProvider + useToast().show(pesan, tone)
```

Helper: `cn()` dari `@/lib/cn` (clsx + tailwind-merge, skala font kustom sudah didaftarkan),
`getStatusStyle()` / `ALL_STATUS_KEYS` dari `@/lib/status`.

### Data

```
repo.<koleksi>.useAll()          hook, reaktif — di dalam komponen
repo.<koleksi>.useById(id)       hook
repo.<koleksi>.all() / byId(id)  non-reaktif — di dalam event handler
repo.<koleksi>.add/update/remove/reset
repo.resetAll()                  kembalikan semua koleksi ke data contoh
useBookingsDetailed()            booking + unit + client + driver, sudah digabung
```

Koleksi: `units clients drivers bookings invoices expenses tracking conversations reminders activities`

Format — **selalu** lewat `useFormat()` dari `@/lib/format`:
```
f.currency(n)  f.currencyCompact(n)  f.number(n)  f.percent(n)
f.date(iso, 'short'|'medium'|'long'|'weekday'|'time'|'monthShort')
f.dateRange(a, b)  f.relative(iso)  f.km(n)  f.duration(menit)
```

Data terikat i18n lewat kunci, bukan teks: `unit.aboutKey`, `unit.featureKeys[]`,
`expense.titleKey`, plus `reminder.<type>` dan `activity.<type>` yang menerima
`{{client}}` dan `{{unit}}`.

Store persist ke localStorage **hanya setelah ada mutasi** — itu perilaku normal zustand.
Ubah bentuk atau isi seed? Naikkan `SEED_VERSION` di `src/data/seed/index.ts`: `migrate`
membuang data tersimpan dan mengisi ulang dari seed, tanpa error di console.

Isi seed: 12 unit · 90 booking · 16 klien · 11 sopir · 80 invoice · 30 pengeluaran ·
9 tracking · 8 percakapan · 9 pengingat · 12 aktivitas.
Sebaran status booking kira-kira 9 berjalan · 10 akan datang · 61 kembali · 10 batal —
sengaja dilapis di `bookings.ts`, jangan diganti jadi acak rata atau dasbor jadi kosong.

Pola area sentuh: elemen setinggi 36px (Button sm, Chip, Tabs) memakai
`after:absolute after:inset-x-0 after:-inset-y-1` supaya area sentuh tetap 44px.
Butuh `relative` di elemen induknya.

### Navigasi

Sudah terpasang. Sumber daftar item: `src/app/nav.ts` (`TAB_ITEMS`, `MORE_ITEMS`) — tambah menu
baru di situ, bukan di komponennya.

```
Bottom nav 5: Beranda · Booking · Klien · Kalender · Lainnya
More sheet:   Unit · Sopir · Pembayaran · Pengeluaran · Pelacakan · Pesan · Pengaturan · Keluar
Route:        / /bookings /units /units/:id /calendar /clients /drivers
              /payments /expenses /tracking /messages /settings /dev /login
Tabel desktop → kartu bertumpuk. Filter → bottom sheet. Tambah → FAB. Pagination → infinite scroll.
```

Judul app bar datang dari `handle` di `routes.tsx`: `{ titleKey }` (diterjemahkan lewat namespace
`nav`) atau `{ title }` (harfiah), plus `{ showBack: true }` untuk tombol kembali.

Login demo: `admin@ttrentcar.id` / `ttrentcar` — juga tampil di layar login.
Halaman design system ada di `/dev` — **hanya saat `npm run dev`**, sengaja tidak ikut
build produksi supaya tidak ter-precache service worker.

---

## 6. Peta File Penting

Diisi sambil jalan. Kolom ini yang bikin sesi baru tidak perlu `grep` seluruh repo.

Semua path relatif ke `tt-rent-car/`. ✓ = sudah ada, ○ = belum dibuat.

| Butuh | File | |
|---|---|---|
| Token warna, tipografi, bentuk | `src/styles/theme.css` | ✓ |
| Reset + utility (`tap` `safe-*` `scroll-x`) | `src/styles/base.css` | ✓ |
| Setup i18next + sync `<html lang>` | `src/i18n/index.ts` | ✓ |
| Terjemahan | `src/i18n/locales/{id,en}/{common,nav}.json` | ✓ |
| Entry point | `src/main.tsx` | ✓ |
| Root — ToastProvider + RouterProvider | `src/App.tsx` | ✓ |
| Definisi route + handle judul | `src/app/routes.tsx` | ✓ |
| Daftar item navigasi | `src/app/nav.ts` | ✓ |
| Shell — AppBar + Outlet + BottomNav | `src/app/layouts/AppShell.tsx` | ✓ |
| Latar bermerek layar login | `src/app/layouts/AuthLayout.tsx` | ✓ |
| AppBar / BottomNav / MoreSheet / Fab | `src/components/layout/` | ✓ |
| Store auth (persist localStorage) | `src/data/store/auth.ts` | ✓ |
| Login mock + guard route | `src/features/auth/` | ✓ |
| Halaman per fitur (11 stub) | `src/features/*/index.tsx` | ✓ diisi per fase |
| Gabung class (clsx + tailwind-merge) | `src/lib/cn.ts` | ✓ |
| Peta status → warna+ikon | `src/lib/status.ts` | ✓ |
| Komponen UI (barrel `index.ts`) | `src/components/ui/` | ✓ 13 komponen |
| Halaman verifikasi design system | `src/features/dev/KitchenSink.tsx` | ✓ pindah ke `/dev` di Fase 2 |
| Konfigurasi Vite + PWA + cache tile OSM | `vite.config.ts` | ✓ |
| Ikon PWA + logo (turunan dari `logo.jpeg`) | `public/icons/` | ✓ |
| Format uang/tanggal (+ `useFormat`) | `src/lib/format.ts` | ✓ |
| Akses data (satu-satunya) | `src/data/repo.ts` | ✓ |
| Seed data + `SEED_VERSION` | `src/data/seed/` | ✓ |
| Pabrik store + 10 store domain | `src/data/store/` | ✓ |
| Tipe domain | `src/types/index.ts` | ✓ |
| Wrapper chart + tema chart | `src/components/charts/` | ✓ 5 chart |
| Kartu KPI, baris booking, kartu unit | `src/components/data/` | ✓ `StatCard`, `BookingRow`, `UnitCard` |
| Layar Dashboard + turunan datanya | `src/features/dashboard/` | ✓ 5 berkas |
| Layar Units + Detail + filter + form | `src/features/units/` | ✓ 5 berkas |
| Layar Bookings + form/detail/filter sheet | `src/features/bookings/` | ✓ 4 berkas |
| Layar Calendar + strip tanggal + acara | `src/features/calendar/` | ✓ 4 berkas |
| Layar Clients + detail/form sheet | `src/features/clients/` | ✓ 3 berkas |
| Layar Drivers + detail + form | `src/features/drivers/` | ✓ 3 berkas |
| Layar Payments + detail invoice | `src/features/payments/` | ✓ 2 berkas |
| Layar Expenses + form pengeluaran | `src/features/expenses/` | ✓ 2 berkas |
| Layar Tracking + peta Leaflet | `src/features/tracking/` | ✓ 2 berkas |
| Layar Messages + chat gelembung | `src/features/messages/` | ✓ 2 berkas |
| Layar Settings | `src/features/settings/index.tsx` | ✓ |
| Preferensi (notifikasi) | `src/data/store/prefs.ts` | ✓ terpisah dari `resetAll` |

Sumber logo: **`logo.jpeg` di akar repo** (2048×2048, artwork di tengah dengan margin putih besar).
Semua ikon diturunkan darinya. Regenerasi setelah logo diganti (butuh ImageMagick):

```bash
cd tt-rent-car/public/icons && magick ../../../logo.jpeg -fuzz 8% -trim +repage /tmp/l.png && magick /tmp/l.png -resize 900x -colors 48 -strip logo.png && magick /tmp/l.png -resize 161x161 -background white -gravity center -extent 192x192 -colors 64 -strip icon-192.png && magick /tmp/l.png -resize 430x430 -background white -gravity center -extent 512x512 -colors 64 -strip icon-512.png && magick /tmp/l.png -resize 320x320 -background white -gravity center -extent 512x512 -colors 64 -strip icon-maskable-512.png && magick /tmp/l.png -resize 150x150 -background white -gravity center -extent 180x180 -colors 64 -strip apple-touch-icon.png && magick /tmp/l.png -resize 56x56 -background white -gravity center -extent 64x64 -strip favicon.png
```

**Logo wajib di atas putih, jangan dibuat transparan.** Bidang putihnya menanggung bentuk
bodi mobil; begitu dijadikan transparan lalu ditaruh di atas maroon, huruf T maroon lenyap
dan logonya hancur. Di layar login logo dibingkai kartu putih, bukan ditempel langsung.
Maskable memakai skala 62% supaya artwork tetap di dalam zona aman.

---

## 7. Keputusan Terkunci

Sudah diputuskan pengguna. **Jangan tanya ulang, jangan ubah tanpa diminta.**

- Platform: **PWA mobile-first**, bukan React Native / Flutter
- Pengguna: **admin/pemilik saja**, tanpa sisi pelanggan
- Data: **mock lokal**, bukan Supabase/Firebase
- Bahasa: **dwibahasa ID/EN** (i18next), mata uang **IDR tunggal**
- Scope: **10 layar penuh**
- Peta: **Leaflet + OSM**, tanpa API key
- Auth: **login mock**, session localStorage
- Nama produk: **TT Rent Car** (referensi "Wheelzie" hanya acuan visual — jangan bawa nama/logo/copy-nya)

---

## 8. Masalah Terbuka

| # | Masalah | Dampak | Status |
|---|---|---|---|
| 1 | Foto unit — belum ada aset | Kartu Units & Unit Details butuh gambar | **Tertutup.** Form unggah foto sudah ada di `UnitFormSheet` (maks 4 foto, dikecilkan otomatis). Placeholder `public/cars/placeholder.svg` dipakai untuk unit tanpa foto. Diputuskan pengguna: **tidak mengambil foto dari internet** — foto armada asli dimasukkan sendiri lewat form. Sumber gratis berlisensi ketat (Unsplash keyless sudah mati; Wikimedia CC BY-SA butuh atribusi), jadi mengunduhnya justru menambah kewajiban lisensi tanpa manfaat |
| 2 | Tile OSM butuh internet; PWA lain jalan offline | Tracking rusak saat offline | Sebagian tertangani — Workbox cache-first `osm-tiles` sudah aktif di `vite.config.ts`, tile yang pernah dibuka tetap tampil offline. Fallback UI menyusul di Fase 11 |
| 3 | Dark mode belum diputuskan | Token sudah siap, implementasi belum | Ditunda ke pasca-MVP |
| 4 | React Router terpasang v8, blueprint semula menulis v7 | Tidak ada — v8 dipakai, blueprint sudah dikoreksi | Tertutup |
| 5 | Teks di `KitchenSink.tsx` dan `PagePlaceholder` masih hardcode Indonesia | Nol — halaman dev dan isi sementara, keduanya hilang sebelum rilis | Sengaja dibiarkan |
| 6 | Ikon PWA maroon dipakai di atas latar maroon layar login — kontras rendah | Kosmetik | Tertutup — `public/icons/icon-mark.svg`, varian tanpa latar maroon |
| 10 | Tautan atribusi "Leaflet" tingginya 14px, di bawah ambang target sentuh | Nol praktis | Diterima. Itu tautan teks sebaris dan WCAG 2.5.8 mengecualikan target sebaris; kreditnya juga wajib menurut lisensi OSM. Wadah atribusinya sendiri sudah dinaikkan ke 30px |
| 9 | Delta KPI pendapatan bisa terlihat ekstrem (ratusan persen) | Kosmetik — angkanya benar | Diterima. Armada punya rentang harga 10× (Ayla Rp 250 rb sampai Alphard Rp 2,5 jt), jadi satu sewa mewah menggeser pendapatan bulanan. Durasi sudah diikat kelas harga; sisanya ayunan wajar untuk rental kecil |
| 8 | Recharts berat (~450 KB). Sekarang menumpang di bongkah `/dev`; begitu Dashboard memakai chart, ia pindah ke bongkah bersama | Bongkah awal tetap 283 KB, tapi route ber-chart akan menarik ~450 KB saat pertama dibuka | Diterima — route sudah dipecah malas. Kalau terasa lambat di Fase 13, pertimbangkan pustaka chart yang lebih ringan atau impor per-modul |
| 11 | **Foto KTP/SIM/paspor tersimpan polos di localStorage** | Privasi — data identitas sensitif terbaca siapa pun yang pegang perangkat, atau lewat satu celah XSS | Terbuka, **wajib dibereskan sebelum produksi.** Butuh penyimpanan terenkripsi di server + kontrol akses. Sekarang ditandai di UI ("Foto disimpan di perangkat ini saja") dan di tipe `ClientDocument` |
| 7 | Tanggal seed berjangkar ke hari pertama dijalankan; setelah ada mutasi, koleksi tersimpan dan tanggalnya membeku | Data terlihat makin basi kalau app dipakai berminggu-minggu tanpa reset | Diterima untuk MVP — `repo.resetAll()` menyegarkan kapan saja |

---

## 9. Log Sesi

Tambah satu baris per sesi. Yang terbaru di atas. Ringkas.

| Tanggal | Dikerjakan | Fase setelahnya |
|---|---|---|
| 2026-08-15 | Navigasi: **Klien naik ke tab utama, Unit turun ke sheet Lainnya**. Form booking: pilih klien lewat **pencarian**, bukan dropdown; nihil hasil memunculkan tombol tambah klien yang membuka form di tempat tanpa kehilangan isian booking. Logo diganti pakai `logo.jpeg` — semua ikon PWA diturunkan darinya | — |
| 2026-08-14 | Pasca-MVP: **kamera langsung untuk foto dokumen klien** — `capture="environment"`, tombol galeri terpisah, dikecilkan ke 1400px agar NIK tetap terbaca. Foto tampil di sheet detail klien. Repo git disiapkan: `git init`, `.gitignore` (Reference dikecualikan), README publik, commit awal 171 berkas | — |
| 2026-08-14 | Pasca-MVP: **form unggah foto unit** — maks 4 foto, dikecilkan ke 900px JPEG lewat `lib/image.ts`, bisa diurutkan dan dihapus, kuota localStorage dijaga try/catch. Foto internet **tidak jadi diambil** (keputusan pengguna, alasan lisensi) | — |
| 2026-08-14 | Pasca-MVP: form tambah/ubah **Unit** dan **Sopir**. Model `ClientDocument` diperluas — jenis `passport` dan **nomor dokumen** wajib; form klien punya baris dokumen dinamis, minimal satu. Nama pemilik dikoreksi jadi **Tampa Taruno**, store auth diberi `migrate` supaya sesi lama ikut tersegarkan tanpa logout | — |
| 2026-08-14 | **Fase 13 selesai — MVP rampung.** Audit aksesibilitas 14 route (ID dan EN) bersih. Sparkline ditulis ulang sebagai SVG sehingga Payments tidak lagi menarik Recharts. Halaman `/dev` dikeluarkan dari build produksi. `PagePlaceholder` dihapus. Ikon login varian terang. Target sentuh kontrol Leaflet diperbaiki. **Offline produksi terbukti**: server dimatikan, deep link tetap termuat penuh | — |
| 2026-08-14 | Fase 12 selesai: Messages (daftar percakapan + chat gelembung + kirim, buka menandai sudah dibaca) dan Settings (bahasa, mata uang, sakelar notifikasi persist, reset data berkonfirmasi, tentang). Seed baru `CHAT_MESSAGES`, store `ttrc:prefs` sengaja di luar `resetAll` | 13 |
| 2026-08-14 | Fase 11 selesai: Tracking dengan peta Leaflet + OSM, marker `divIcon`, polyline rute, panel menempel 3 snap, fallback offline. `Sheet` dapat prop `modal` dan `bottomOffset`. Dua bug diperbaiki: z-index Leaflet menimpa sheet, dan `handlePointerUp` membaca state basi saat seret cepat | 12 |
| 2026-08-14 | Fase 10 selesai: Payments (3 KPI, cari, chip status, detail invoice) dan Expenses (saldo, arus kas dua seri, donut kategori, CRUD pengeluaran dengan judul bergantung kategori). Komponen baru `MultiAreaTrend`. `EXPENSE_TITLES` di-export dari seed supaya form tidak punya salinan daftar sendiri | 11 |
| 2026-08-14 | Fase 9 selesai: Clients (cari, CRUD penuh tambah/ubah/hapus berkonfirmasi, riwayat booking per klien) dan Drivers (cari, chip status, detail + jam kerja + performa + jadwal). Validasi email pakai regex `refine`, bukan `.email()` — aman lintas versi zod | 10 |
| 2026-08-14 | Fase 8 selesai: layar Calendar (strip tanggal bertitik, agenda per jam, tab Semua/Pickup/Return, sheet detail jadwal). Model `Booking` dapat `pickupTime`/`returnTime`, form booking dapat field jam serah. `f.monthYear()` ditambahkan | 9 |
| 2026-08-14 | Fase 7 selesai: layar Bookings (chip status, 4 KPI bersparkline, DivergingBars, cari, sheet filter tipe+bayar+urutan), form tambah tervalidasi react-hook-form + zod, sheet detail dengan aksi Tandai Lunas dan Batalkan. `@hookform/resolvers` dipasang | 8 |
| 2026-08-14 | Fase 6 selesai: `UnitCard`, daftar unit (cari nama/plat, chip status, sheet filter tipe+urutan), detail unit (galeri bertitik, spesifikasi, fitur, chart km, hapus berkonfirmasi). `AreaTrend` dapat prop `xAxisInterval` — bawaan Recharts membuang label bulan tak beraturan | 7 |
| 2026-08-14 | Fase 5 selesai: Dashboard 10 bagian, `StatCard` + `BookingRow` + `useDashboardData`, cek ketersediaan berfungsi nyata. Perbaikan akar: `min-w-0` di Input/Select (input tanggal menjebol layar), margin kiri negatif AreaTrend memotong label mata uang. Seed: durasi sewa diikat kelas harga, aktivitas dibuat beragam | 6 |
| 2026-08-14 | Fase 4 selesai: 5 chart + tooltip/legend bersama. Palet chart divalidasi dan **diurut ulang** (ΔE 2,4 → 16,2). Seed booking dinaikkan 40→90 dan disebar berlapis supaya chart tren dan donut punya isi. Route dipecah malas: bongkah awal 880 KB → 283 KB. `migrate` ditambahkan supaya kenaikan `SEED_VERSION` tidak melempar error | 5 |
| 2026-08-14 | Fase 3 selesai: tipe domain, `format.ts` + `useFormat`, seed deterministik (12 unit, 40 booking, 16 klien, 11 sopir, 38 invoice, 30 pengeluaran, 9 tracking, 8 percakapan, 9 pengingat, 12 aktivitas), 10 store persist, `repo.ts`. Terverifikasi: mutasi bertahan setelah reload, `resetAll` mengembalikan seed, format benar di ID dan EN | 4 |
| 2026-08-14 | Fase 2 selesai: router v8 (14 route), AppShell + AppBar + BottomNav + MoreSheet + Fab, `nav.ts`, login mock + guard + persist, Settings dengan pengalih bahasa, 11 stub layar. Perbaikan akar: `safe-*` bentrok `p-*`, lahir utility `gutter`/`gutter-lg`. `navigateFallback` ditambah supaya deep link jalan offline | 3 |
| 2026-08-14 | Fase 1 selesai: `cn.ts`, `status.ts` (17 status → 5 nada), 13 komponen UI + barrel, KitchenSink. Typecheck + build bersih. Terverifikasi: emas tidak pernah jadi warna teks, semua target sentuh ≥44px, tanpa scroll horizontal, Sheet (snap/Esc/scroll-lock/fokus) dan Toast jalan | 2 |
| 2026-08-14 | Fase 0 selesai: scaffold manual (bukan `npm create vite`), token tema, palet Tailwind di-reset, font, PWA + cache tile OSM, i18n ID/EN, ikon, struktur folder. Typecheck + build bersih, terverifikasi di browser 375px | 1 |
| 2026-08-14 | Analisa 10 referensi, konfirmasi 7 keputusan, tulis `blueprint.md` + `handoff.md` | 0 |

---

## 10. Cara Merawat File Ini

Di **akhir tiap sesi** (atau saat konteks mau penuh), perbarui:

1. Tanggal + fase aktif di header
2. Tabel §2 — centang yang selesai
3. §3 — tulis ulang "Aksi berikutnya" jadi langkah konkret berikutnya, bukan kalimat kabur
4. §6 — tambah file baru yang penting
5. §8 — tambah/tutup masalah
6. §9 — satu baris log

Jaga file ini **di bawah ~500 baris**. Kalau membengkak, pangkas §9 jadi 10 baris terakhir.
Detail rencana masuk `blueprint.md`, bukan sini.
