# Jastip

Aplikasi untuk mengelola **Open Jastip lokal**: jasa titip dari mall, event/bazaar, outlet, atau kota lain di dalam negeri. Mencakup buka PO, rekap pesanan, DP, pelunasan/refund, sampai pengiriman.

Riset & keputusan desain: [docs/research.md](docs/research.md).

## Stack

- [Next.js 16](https://nextjs.org) (App Router, TypeScript, Tailwind CSS v4)
- [Supabase](https://supabase.com) (Postgres + Auth + Storage), via `@supabase/ssr`

> Next.js 16: file `middleware` sudah diganti jadi `proxy` → lihat [src/proxy.ts](src/proxy.ts).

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

## Struktur

```
src/
  app/                 # routes (App Router)
  lib/supabase/        # client (browser), server, proxy session refresh
  lib/fees.ts          # hitung fee jastip (flat / persen / bertingkat)
  proxy.ts             # refresh session Supabase tiap request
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
