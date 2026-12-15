# Riset terbuka: Jastip lokal berbasis destinasi

_Diperbarui 2026-12-15. Daftar pertanyaan yang **belum** terjawab. Pendamping: [business-flow.md](business-flow.md) untuk alurnya, [research.md](research.md) untuk pasar dan kompetitor._

## Ringkasan

Sisi penjual (jastiper) sudah cukup diriset: harga, perilaku, ekonomi event, peta kompetitor. Yang belum: **sisi pembeli**, **untung-rugi satu jendela**, dan **jalur uang**. Satu temuan kompetitor juga mengubah bentuk pertanyaannya — lihat bagian 1.

## 1. Cek kompetitor langsung — kerjakan duluan

**Jastiper.id** ternyata sudah menjual mekanik yang sama:

> "Kelola tiap trip jastip pakai **Open PO** (booking DP, stok final dikonfirmasi belakangan) … Tinggal bagikan satu link ke pembeli, gratis dengan alamat toko sendiri."
> Contoh alamat: `jastiper.id/tokokamu/po/open-po-jepang`

Artinya: toko per-trip, tautan yang dibagikan, pre-order bergerbang DP — **gratis**. Yang tidak dimilikinya: penegakan 75%, anonimitas sebagai prinsip desain, kredit lintas jendela, dan penangkapan permintaan destinasi.

**Konsekuensi:** mekaniknya bukan hal baru. Diferensiasi tinggal tiga hal, dan dua di antaranya belum diuji ke pembeli. Pertanyaan risetnya berubah dari *"apakah alur ini masuk akal"* menjadi:

> Apakah anonimitas + kredit + penangkapan permintaan cukup untuk memindahkan pembeli dari produk gratis yang sudah melakukan sisanya?

| Yang belum diverifikasi | Catatan |
|---|---|
| Apakah JastipOS (`Katalog Link online`) dan JastipKu juga menegakkan gerbang deposit | Baru membaca halaman marketing |
| Apakah ada yang menyembunyikan identitas operator | Tidak ada yang menyebutkannya |
| Apakah alurnya benar-benar semulus klaimnya | **Belum ada yang membeli langsung sebagai pembeli** |

## 2. Tiga lubang riset

| Celah | Kenapa penting | Cara menutup | Usaha |
|---|---|---|---|
| **Riset sisi pembeli = nol** | Semua data yang terkumpul tentang *jastiper* (penjual). Model sudah membalik persona utama ke pembeli, dan belum ada satu pun bukti tentang mereka: mau tidak deposit 75% ke toko tanpa nama, bagaimana menemukan jendela, apakah pernah kembali | Wawancara 10 orang yang pernah membeli lewat jastip: berapa yang dibayar di muka, apa yang membuat mereka tidak percaya pada toko tanpa nama | 1 hari |
| **Tidak ada P&L per jendela** | Ada model pendapatan Layer 2, tapi **belum ada model apakah satu jendela *Anda* untung**: transport, asisten, parkir, packing, kurir, fee QRIS, jam kerja | Satu halaman P&L untuk satu jendela pada 50 pesanan dan pada 150 pesanan. Kalau hanya untung di 150, ukuran jendela *itulah* modelnya | Setengah hari |
| **Deposit 75% masih asumsi** | 75% adalah angka sendiri. Kalau di situlah konversi jatuh, seluruh alur dirancang di sekitar konstanta yang salah | Jendela 1 di 75%, jendela 2 di 50%, audiens sama. Bandingkan konversi deposit, bukan pujian | Dua jendela |

Satu angka lagi yang belum pernah diukur, padahal justru sumber daya yang paling langka: **berapa jam satu jendela sebenarnya**. Jalankan jendela pertama secara manual dengan stopwatch. Baseline itu menjadi patokan yang harus dikalahkan setiap fitur berikutnya.

## 3. Gerbang sebelum jendela pertama

Ini bukan celah riset, tapi syarat yang harus selesai sebelum rupiah pertama masuk.

| Gerbang | Status | Yang dibutuhkan |
|---|---|---|
| **Jalur uang** | Ditandai di R1/R7, belum diputuskan | Entitas mana yang menampung deposit (QRIS pribadi membatalkan janji anonimitas pada struk pertama), dan penyedia mana yang mau onboarding pada skala ini |
| **Pendaftaran PSE** | Kewajiban diketahui, belum diurus | Gratis, lewat OSS, wajib sebelum sistem dipakai pengguna; sanksi berjenjang sampai pemblokiran akses |
| **Dasar PDP** | Diketahui, belum dirinci | Pemberitahuan privasi, masa retensi, jalur penghapusan. PP 33/2026 berlaku 16 Januari 2027 |
| **Ambang penahanan dana** | Tidak diketahui | Kapan menahan uang pembeli berhenti menjadi "toko menerima DP" dan mulai menjadi perantara pembayaran yang butuh izin |

## 4. Yang tidak perlu diriset lagi

Daftar destinasi, kalender event, varian model fee, tier harga kompetitor, dan ukuran pasar — semuanya sudah cukup stabil untuk dijalankan. Meneliti ulang bagian ini adalah menunda dengan membawa spreadsheet.

## 5. Kerjakan minggu ini

- [ ] Beli satu barang lewat Open PO Jastiper.id sebagai pembeli sungguhan
- [ ] Jalankan satu jendela manual (posting + form + QRIS + spreadsheet) dengan stopwatch dan lembar P&L
- [ ] Tanya 10 pembeli jastip: berapa yang dibayar sebelum barang datang, dan maukah membayarnya ke toko tanpa nama

## Cara pakai dokumen ini

Tandai `[ ]` belum, `[~]` sebagian, `[x]` terjawab. Jawaban yang mengubah alur naik ke [business-flow.md](business-flow.md); yang mengubah peta pasar naik ke [research.md](research.md). Dokumen ini menyimpan pertanyaan, bukan keputusan.
