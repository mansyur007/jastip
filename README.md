# Jastip

Aplikasi untuk mengelola **Open Jastip lokal**: jasa titip dari mall, event/bazaar, outlet, atau kota lain di dalam negeri. Mencakup buka PO, rekap pesanan, DP, pelunasan/refund, sampai pengiriman.

Riset & keputusan desain: [docs/research.md](docs/research.md).
Alur bisnis (Layer 1): [docs/business-flow.md](docs/business-flow.md).
Riset terbuka: [docs/research-backlog.md](docs/research-backlog.md).

**Prototype (data contoh):** https://mansyur007.github.io/jastip/

## Stack

- [Next.js 16](https://nextjs.org) (App Router, TypeScript, Tailwind CSS v4)
- [Supabase](https://supabase.com) (Postgres + Auth + Storage), via `@supabase/ssr` (client di browser)
- Static export (`output: "export"`) → GitHub Pages lewat [GitHub Actions](.github/workflows/pages.yml)

> Karena di-host statis, tidak ada server Next.js: tanpa `proxy.ts`, Server Actions, atau cookies di server.
> Data nanti diambil langsung dari browser ke Supabase, diamankan oleh RLS.
> Saat ini UI masih memakai data contoh di [src/lib/mock-data.ts](src/lib/mock-data.ts).

## Mulai

```bash
npm install
cp .env.example .env.local      # isi URL & publishable key Supabase
npm run dev                     # http://localhost:3000
```

### Database

Skema ada di [supabase/migrations/](supabase/migrations/).

- **Supabase lokal** (butuh Docker): `npm run db:start`, lalu `npm run db:reset` untuk menerapkan migration.
- **Supabase cloud**: `npx supabase link --project-ref <ref>` lalu `npx supabase db push`.
- Generate tipe TypeScript: `npm run db:types`.

### Deploy

Setiap push ke `main` otomatis di-build dan di-deploy ke GitHub Pages. Untuk mencoba build statis secara lokal:

```bash
PAGES_BASE_PATH=/jastip npm run build   # hasil di out/
```

## Struktur

```
src/
  app/                 # routes: dashboard, sesi, pesanan, pelanggan
  components/          # UI kecil (badge, card, table, nav)
  lib/mock-data.ts     # data contoh prototype
  lib/summary.ts       # hitung total/DP/sisa tagihan + teks tagihan WA
  lib/fees.ts          # hitung fee jastip (flat / persen / bertingkat)
  lib/supabase/        # client Supabase (browser)
supabase/
  config.jsonc         # konfigurasi Supabase lokal
  migrations/          # skema DB + RLS
```

## Ruang lingkup MVP

1. **Sesi Open Jastip**: lokasi (mall/event/outlet/kota), tanggal, buka/tutup PO, aturan fee, persen DP.
2. **Katalog & pesanan**: item dengan harga estimasi dan kuota, rekap pesanan per pemesan.
3. **Pembayaran**: DP, pelunasan setelah harga final, refund kalau barang kosong. Metode transfer/QRIS/e-wallet/cash.
4. **Belanja**: tandai item terbeli/kosong/diganti, input harga aktual.
5. **Pengiriman**: ambil sendiri, ketemuan, kurir instan (GoSend/GrabExpress), atau kurir reguler + resi.
6. **Laporan**: omzet, fee, sisa tagihan per sesi.
