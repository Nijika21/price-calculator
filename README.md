# Price Calculator (`calc.ganiworks.my.id`)

Aplikasi web (**PWA**) untuk menghitung estimasi biaya proyek freelance secara cepat, transparan, dan terukur. Dibangun sebagai *suite* kalkulator harga berbasis kontrak domain generik (`PriceCalculator`), dimulai dengan **Kalkulator #1: HitungFee**.

- **Live App:** https://calc.ganiworks.my.id
- **Repository:** https://github.com/Nijika21/price-calculator

## Fitur Utama

- **Perhitungan Estimasi Proyek (HitungFee):**
  - Basis harga minimum (*floor*) berdasarkan pengalaman kerja atau harga perangkat kerja.
  - Lingkup teknis: jumlah fitur CRUD, relasi antar tabel, dan integrasi library pihak ketiga.
  - Pilihan autentikasi (Manual, Google, Apple, Facebook), kompleksitas Frontend, target Platform (Website, Mobile, Web + Mobile), serta add-on (Payment Gateway, Realtime, Cron/Queue, Export/Import, Multi-bahasa, Push Notification, Play Store, dan App Store dengan kurs USD→IDR live).
  - Faktor overhead 10%, tingkat urgensi (Normal / Kejar Tayang / ASAP), infrastruktur (VPS + Domain + Setup), serta turunan otomatis untuk **Harga Net (90%)**, **Saran DP (50%)**, **Maintenance (10%)**, dan **Biaya Revisi Luar Kuota**.
- **Output Siap Kirim:**
  - Salin ringkasan WhatsApp dalam **Mode Klien** (ringkas, siap kirim) atau **Mode Internal** (rinci per komponen).
  - Cetak / simpan **Penawaran PDF A4** yang bersih.
  - Simpan riwayat estimasi secara lokal (`localStorage`), duplikat, muat ulang, serta **Export / Import JSON**.
- **Antarmuka Minecraft Java Edition (Vanilla 1.20.4) & Backdrop 3 Dimensi:**
  - Panel, slot, tombol batu 9-slice, font `Monocraft` + `Miracode`, dan efek suara klik tombol asli (`SFX` bisa di-toggle).
  - Backdrop `<canvas>` scroll-locked dengan 3 dimensi yang bisa diganti kapan saja:
    - **Overworld:** Grass → Dirt → Stone (+ Andesite, Granite, Diorite, Gravel) → Deepslate (+ Tuff) → Bedrock dengan distribusi ore triangular.
    - **Nether (Crimson Forest):** Crimson Nylium → Netherrack (+ Quartz, Gold, Blackstone, Gravel, Magma, Lava, Ancient Debris) → Bedrock.
    - **The End:** 2D End Arena lengkap dengan Obsidian Pillars rata di lapisan dasar, live End Crystal, Iron Bars cage, Exit Fountain + Dragon Egg + Wall Torch, End Stone Island, dan Void.
  - **Mode Kamera (`F1`):** Sembunyikan seluruh UI dan scrim untuk melihat background penuh.
  - **Panduan (`?`):** Modal informasi aplikasi dan penjelasan komponen perhitungan.
- **PWA Offline-Ready:** Dapat di-install di desktop maupun ponsel dan tetap berjalan secara offline.

## Tech Stack

- **Framework:** Vite 6 + React 19 + TypeScript (strict)
- **Styling:** Tailwind CSS v4 + custom Java GUI primitives (`src/styles/java-gui.css`)
- **PWA:** `vite-plugin-pwa` (Workbox service worker)
- **Testing:** Vitest (unit test formula presisi rupiah & generator strata dunia)
- **Hosting:** Vercel (`calc.ganiworks.my.id`)

## Struktur Proyek

```text
├── public/
│   ├── fonts/               # Monocraft & Miracode (bundled lokal)
│   ├── sounds/              # Efek suara klik tombol
│   ├── textures/mc/         # Aset PNG Vanilla Minecraft 1.20.4
│   └── icons/               # Ikon PWA
└── src/
    ├── app/                 # App shell & TopBar
    ├── components/
    │   ├── ui/              # Primitives GUI, WorldBackdrop, HelpModal, Toast
    │   ├── calculator/      # Form input HitungFee per bagian
    │   ├── breakdown/       # SummaryPanel, MobileBottomBar, PrintQuotation
    │   └── saved/           # SavedDrawer (arsip lokal & backup JSON)
    ├── lib/
    │   ├── calculators/     # Kontrak PriceCalculator, HitungFeeCalculator, registry, tests
    │   ├── currency/        # Fetcher kurs USD→IDR live + cache + override manual
    │   ├── format/          # Formatter Rupiah, generator teks WA, clipboard fallback
    │   ├── storage/         # Repositori localStorage + Export/Import JSON
    │   ├── audio/           # Pemutar SFX klik tombol
    │   └── world/           # Generator strata Overworld, Nether, The End + tests
    └── styles/              # index.css, java-gui.css, print.css
```

## Menjalankan Secara Lokal

```bash
# Install dependencies
npm install

# Jalankan dev server
npm run dev

# Jalankan unit test
npm test

# Build produksi
npm run build

# Preview hasil build
npm run preview
```

## Referensi

Formula Kalkulator #1 (HitungFee) terinspirasi dari [hitungfee.vercel.app](https://hitungfee.vercel.app/).
