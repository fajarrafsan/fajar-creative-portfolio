# Portofolio Fajar Rafsan

Situs portofolio dua bahasa (Indonesia dan Inggris): halaman utama dan satu halaman cerita untuk tiap proyek besar.

## Stack

- [vinext](https://github.com/cloudflare/vinext) (Vite dan React 19 RSC) di atas Cloudflare Workers
- Tailwind CSS v4
- [Motion](https://motion.dev) untuk animasi
- Font di `public/fonts`, dideklarasikan di `app/fonts.css`

## Struktur

```
app/
  page.tsx               Halaman utama
  proyek/[slug]/page.tsx Halaman cerita proyek, misalnya /proyek/glowmarket
  content.ts             Isi halaman utama: proyek, riwayat, sertifikat, kontak
  lib/cases.ts           Isi halaman cerita: alur, keputusan, yang belum beres
  lib/case-code.ts       Potongan kode asli dari repo tiap proyek, dengan tautan ke barisnya
  lib/excerpts.ts        Kode dan layar di bagian yang bisa digeser
  lib/covers.ts          Daftar tangkapan layar di app/covers
  lib/journal.ts         Hitungan jurnal penjualan, disalin dari PostingPenjualanService GlowMarket
  lib/i18n.tsx           Pilihan bahasa, juga lewat ?lang=en
  sections/              Bagian halaman
  components/            Komponen yang dipakai bersama
worker/index.ts          Entry Cloudflare Worker
```

## Menambah proyek

1. Tambahkan datanya di `projects` dalam `app/content.ts`. Proyek dengan `featured: true` tampil besar, sisanya masuk daftar.
2. Untuk proyek besar, isi `colour` dengan warna dari stylesheet aplikasinya sendiri. Pilih `text` (`paper` atau `ink`) yang kontrasnya minimal 4,5:1. Warna itu dipakai di poster, halaman cerita, dan daftar keahlian; lime tetap khusus untuk Fajar.
3. Untuk proyek besar, simpan tangkapan layarnya di `app/covers`, daftarkan di `app/lib/covers.ts`, lalu tulis ceritanya di `app/lib/cases.ts`.

## Logo

Bentuknya ada di `public/favicon.svg` (ikon), `app/components/logo-mark.tsx` (halaman), dan `public/safari-pinned-tab.svg` (satu warna). Kalau diubah, samakan ketiganya, jalankan `python scripts/make-favicon.py`, lalu naikkan angka `?v=` di `app/layout.tsx`.

## Perintah

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run start    # menjalankan hasil build
npm run lint
```

Butuh Node.js 22.13.0 atau lebih baru.
