# Riset singkat: Open Jastip lokal

_Diperbarui 2026-12-15. Fokus: **pasar lokal** (dalam negeri). Ini arah awal, belum final._

## Yang dimaksud jastip lokal

Jastiper membeli barang di lokasi fisik dalam negeri lalu meneruskannya ke pemesan:

- **Mall / tenant**: promo, diskon, barang yang tidak dijual online.
- **Event / bazaar / pop-up**: barang terbatas dan antre, misalnya bazaar fashion, event kolektor, konser (merchandise).
- **Outlet / pabrik**: harga outlet.
- **Kota lain**: oleh-oleh atau produk khas daerah.

Karena tidak lintas negara, **tidak ada kurs dan bea cukai**. Komponen harganya cukup harga barang, fee jastip, ongkir, dan diskon.

## Alur

```
Buka PO → Pesanan masuk → DP → Tutup PO → Belanja (hari-H)
→ Harga final → Pelunasan / refund → Packing → Kirim / ambil → Selesai
```

- Event biasanya punya **jendela waktu pendek** dan **kuota per item** (siapa cepat dia dapat).
- Di hari-H sering ada barang kosong atau harga berubah, jadi butuh status per item (terbeli/kosong/diganti) dan refund otomatis.
- Pengiriman lokal sering memakai **kurir instan** (same-day) atau **ketemuan/ambil sendiri**, selain kurir reguler.

## Model fee yang umum

- **Flat per item**, misalnya Rp10.000/item.
- **Persentase** dari harga barang.
- **Bertingkat** berdasarkan harga. Contoh dari satu jastiper: Rp10.000/item untuk barang < Rp100.000 dan Rp20.000/item di atasnya, plus diskon fee untuk ≥ 4 pcs.

Skema mendukung ketiganya (`trips.fee_type`), dan bisa ditimpa per item (`items.fee_override`). Logikanya ada di `src/lib/fees.ts`.

## Pain point (biasanya chat + spreadsheet)

- Rekap pesanan dari banyak DM/WA, sering dobel atau terlewat.
- Hitung total per pemesan setelah harga aktual keluar.
- Lacak siapa yang sudah DP, lunas, atau perlu refund.
- Margin tipis: ongkos transport dan waktu jastiper jarang dihitung.
- Rekap untuk packing dan pengiriman.

## Kompetitor / referensi

- **Lion Parcel LioJastip**: fitur auto-rekap untuk jastiper, tapi terikat ke layanan kurirnya.
- Banyak jastiper mengunggah barang ke marketplace dengan harga yang sudah termasuk fee. Biaya layanan marketplace memotong margin.

## Model data (lihat `supabase/migrations/`)

| Tabel | Isi |
|---|---|
| `trips` | sesi Open Jastip: lokasi, tanggal, jendela PO, aturan fee, persen DP, status |
| `items` | katalog per sesi: harga estimasi, kuota, status |
| `customers` | pemesan: nama, WA, IG, alamat |
| `orders` | pesanan per pemesan per sesi: status, metode kirim, ongkir |
| `order_items` | barang dalam pesanan: qty, harga estimasi/aktual, fee, status beli |
| `payments` | DP / pelunasan / refund, metode, bukti |
| `shipments` | kurir, resi |
| `order_summaries` (view) | total barang, fee, ongkir, sudah dibayar |

RLS: setiap jastiper (akun auth) hanya melihat datanya sendiri.

## Belum diputuskan

- Form pesanan publik untuk pemesan (tanpa login)? Butuh RLS / route khusus.
- Multi-admin per jastip (tim)?
- Upload bukti transfer ke Supabase Storage.
- Integrasi ongkir/kurir (API) atau cukup input manual dulu.

## Sumber

- [Jawapos: 5 langkah belanja lewat jastip (contoh fee bertingkat)](https://www.jawapos.com/lifestyle/1909010048/5-langkah-yang-harus-diperhatikan-saat-belanja-lewat-jastip)
- [Mojok: seminggu buka jastip](https://mojok.co/terminal/seminggu-buka-jastip-sudah-cukup-membuat-saya-pusing/)
- [Jurnal.id: tips bisnis jastip](https://www.jurnal.id/id/blog/tips-bisnis-jastip-yang-menguntungkan-dan-contohnya/)
- [Katadata: Lion Parcel LioJastip auto-rekap](https://katadata.co.id/amp/info/6b097a80274f3/lion-parcel-permudah-bisnis-jastip-lewat-fitur-auto-rekap-liojastip)
- [Tokopedia: biaya layanan](https://www.tokopedia.com/help/article/biaya-layanan)
