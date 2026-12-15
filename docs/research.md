# Riset singkat: Open Jastip

_Dibuat 2026-12-15. Singkat, untuk arah awal; belum final._

## Alur umum

```
Open PO → Pesanan masuk → DP → Close PO → Belanja → Harga final
→ Pelunasan / refund → Packing → Kirim (resi) → Selesai
```

- **Open / close order**: jastiper membuka PO untuk periode tertentu (biasanya sebelum/selama trip), lalu menutupnya.
- **DP di awal**: umum dipakai untuk mengamankan modal dan mencegah pemesan batal/kabur.
- **Pelunasan** ditagih setelah harga aktual + kurs + fee + ongkir diketahui.
- **Barang kosong/sold out**: perlu mekanisme refund DP atau ganti barang.

## Pain point yang biasa diselesaikan manual (chat + spreadsheet)

- Rekap pesanan dari banyak chat/DM.
- Hitung harga: `harga lokal × kurs + fee jastip (+ bea/pajak bila ada) + ongkir`.
- Lacak siapa yang sudah DP / lunas / perlu refund.
- Kuota barang terbatas (first come first served).
- Rekap untuk packing & pengiriman per pemesan.

## Regulasi bea cukai (impor via barang bawaan penumpang)

Berdasarkan PMK 34/2025 (perubahan PMK 203/PMK.04/2017, berlaku 6 Juni 2025):

- Barang **pribadi** penumpang: bebas bea masuk & pajak impor hingga **FOB US$500 per orang per kedatangan**. Kelebihannya kena bea masuk 10% + PPN.
- Barang **bukan pribadi** (barang titipan untuk dijual kemungkinan masuk kategori ini — perlu dikonfirmasi): bea masuk 10%, PPN 12%, PPh 22 impor 5%.
- Barang di atas US$500 wajib dideklarasikan lewat Customs Declaration (All Indonesia).

Implikasi untuk aplikasi: simpan **nilai FOB per item & total per trip**, beri peringatan bila melewati ambang, dan sediakan komponen biaya bea/pajak di perhitungan harga.

## Entitas data awal

| Entitas | Field kunci |
|---|---|
| `Trip` / Sesi | negara/kota, tanggal, open/close PO, kurs, fee default, status |
| `Item` | nama, link/foto, harga lokal, mata uang, kuota, status (tersedia/kosong) |
| `Customer` | nama, kontak (WA/IG), alamat |
| `Order` | customer, trip, status, total, ongkir |
| `OrderItem` | item, qty, harga aktual, fee, status beli |
| `Payment` | order, jenis (DP/pelunasan/refund), nominal, bukti, waktu |
| `Shipment` | order, kurir, resi, status |

## Sumber

- [Catat! Bawa Barang Bawaan di atas US$500 Kena Pungutan Bea Masuk — Bisnis.com](https://ekonomi.bisnis.com/read/20260102/259/1941051/catat-bawa-barang-bawaan-di-atas-us500-kena-pungutan-bea-masuk)
- [PMK 34 Tahun 2025 — JDIH Kemenkeu](https://jdih.kemenkeu.go.id/api/download/0ffe8635-4ba7-4606-a9f8-432393519dfc/34%20Tahun%202025.pdf)
- [Aturan baru PMK 34/2025 — Pajak.com](https://www.pajak.com/pajak/aturan-baru-pmk-34-2025-ubah-pengenaan-pajak-barang-bawaan-dari-luar-negeri/amp/)
- [Aturan Barang Bawaan Luar Negeri Terbaru — GNFI](https://www.goodnewsfromindonesia.id/short/aturan-barang-bawaan-luar-negeri-terbaru-batas-bebas-pajak-tetap-us500)
- [Alur pembelian — Jurnal.id](https://www.jurnal.id/id/blog/alur-pembelian-yang-harus-dilalui-untuk-aktivitas-bisnis-lebih-rapi/)
