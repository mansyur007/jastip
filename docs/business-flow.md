# Alur bisnis: Jastip lokal berbasis destinasi

_Diperbarui 2026-12-15. Dokumen pendamping [research.md](research.md). Fokus: **Layer 1** — satu operator, model operasi yang bisa diulang._

## Ringkasan

Jastip yang dijalankan **sambil perjalanan**: operator membuka jendela katalog untuk destinasi yang sedang dikunjungi, pembeli mengklaim barang dan membayar deposit, operator berbelanja sesuai daftar, lalu pelunasan dan pengiriman.

Yang dijual bukan nama orang, tapi **destinasi dan jendelanya**.

Tujuan tahap ini bukan pendapatan, bukan jumlah pengguna. Tujuannya satu: **membuktikan ada pembeli yang kembali** — pembeli yang deposit di jendela berikutnya, dan berikutnya lagi.

## Dua lapis

| Lapis | Isi | Kapan |
|---|---|---|
| **Layer 1 — model operasi** | Satu operator (pendiri) yang sedang perjalanan. Aplikasi *adalah* bisnisnya. Nilai ada di konversi pembeli dan pembelian ulang; efisiensi sisi jastiper belum relevan. | Sekarang |
| **Layer 2 — platform** | Rel yang sama disewakan ke jastiper lain, distribusi lewat penyelenggara event, take rate. | Setelah Layer 1 menghasilkan pembeli berulang |

Keputusan di Layer 2 tidak boleh membentuk satu pun kebutuhan Layer 1. Ambang pindah lapis: 10 pembeli yang deposit di 3 jendela berturut-turut.

## Model (Layer 1)

Empat aturan yang membentuk seluruh alur:

1. **Destinasi, bukan orang.** Pembeli melihat "Tokyo, 15–17 Jan", bukan siapa yang pergi.
2. **Jendela waktu.** Katalog hanya untuk destinasi itu, hanya terbuka sekitar 2 hari.
3. **Dua jenis kelangkaan.** Batas waktu (tutup) dan batas kuota (habis) adalah janji yang berbeda; pembeli harus selalu tahu mana yang menutup pintu.
4. **Deposit sebelum belanja.** Klaim baru sah kalau deposit masuk. Deposit adalah komitmen pembeli sekaligus izin operator untuk membelanjakan uangnya.

## Alur

| # | Tahap | Yang terlihat | Kenapa penting |
|---|---|---|---|
| 0 | **Permintaan pra-perjalanan** (selalu aktif) | Pembeli meminta destinasi + barang. Operator melihat panas permintaan per destinasi sebelum memesan apa pun. | Toko tidak pernah benar-benar "tutup" — ia sedang mengumpulkan perjalanan berikutnya. Satu-satunya tahap yang berjalan sepanjang tahun, dan satu-satunya yang menghasilkan pembelian ulang. |
| 1 | **Jendela dibuka** | "Tokyo, 15–17 Jan, tutup dalam 41:02:11". Katalog, harga estimasi, kuota. Tanpa nama, tanpa wajah. | Urgensi yang jujur: jendelanya memang nyata. Framing destinasi membuat katalog bisa dibaca orang yang bukan pengikut lama. |
| 2 | **Klaim + deposit 75%** | Pembeli memilih barang, melihat nominal deposit persis, membayar, slot terkunci. | Gerbang yang tidak bisa ditiru Google Form. Tanpa ini, pembeli terekspos pada operator yang tidak jadi berangkat, dan operator terekspos pada pembeli yang hilang. |
| 3 | **Jendela ditutup** | Katalog terkunci. Operator menerima **satu daftar belanja, dikelompokkan per toko/booth** — bukan 200 pesanan. | Operator sedang berlibur. Kalau tahap ini menghasilkan inbox per pembeli, modelnya gagal dan berakhir di spreadsheet. |
| 4 | **Hari belanja** | Tandai terbeli / kosong / diganti, isi harga aktual per baris. Tanpa kerja per pembeli. | Pertanyaan asli pembeli — "dapat tidak, harganya turun tidak" — terjawab tanpa operator mengetik 100 kali. |
| 5 | **Pelunasan** | Sisa 25%, atau kredit kalau harga aktual lebih rendah. | Titik kepercayaan, sekaligus titik di mana operator bisa terjebak mengembalikan uang ke hampir semua pembeli (lihat R2). |
| 6 | **Kirim & tutup** | Kirim massal atau ambil sendiri, bukti serah terima, dan saldo pembeli tampil sebagai **kredit untuk destinasi berikutnya**. | Penutupan bukan akhir, tapi pembukaan loop berikutnya. Pembelian ulang dibuat di sini, bukan di iklan. |

## Definisi "reguler yang berulang"

Bukan pengguna aktif harian. Jastiper bekerja 2–4 hari sebulan lalu hilang tiga minggu.

| Metrik | Arti |
|---|---|
| **Konversi deposit dalam jendela** | % orang yang membuka katalog lalu benar-benar deposit |
| **Deposit jendela kedua** | % pendeposit jendela N yang deposit lagi di jendela N+1 — **ini definisi operasional "reguler"** |
| **Pengecualian pelunasan per jendela** | Jumlah pembeli yang tagihannya harus disentuh manual — ini biaya waktu libur operator |

Target pembuktian: **10 pembeli × deposit di 3 jendela berturut-turut.**

## Cakupan tahap 1

**Bangun dulu:**

1. **Jendela publik.** Satu tautan yang bisa dibagikan. Menampilkan **ke mana** dan **kapan**, hitungan mundur, katalog — dan tidak menampilkan siapa yang berangkat.
2. **Gerbang klaim + deposit.** Klaim hanya ada kalau deposit masuk. Klaim tanpa deposit kedaluwarsa dan slot dilepas.
3. **Keadaan kosong yang jujur.** Toko tutup sekitar 340 hari setahun. Saat tutup, yang tampil adalah penangkapan permintaan (destinasi + barang), bukan halaman mati.

**Tetap manual dulu:** daftar belanja, pelunasan, pengiriman. Pada skala satu operator, itu bisa dikerjakan satu malam di spreadsheet. Mengotomatiskan bagian ini sekarang menghabiskan anggaran pada hal yang tidak menentukan hidup-matinya model.

**Bukan tahap ini:** resi/kurir, laporan/analitik, refund otomatis, multi-admin, listing marketplace, otomasi WhatsApp, akun pembeli dengan kata sandi.

**Uji dulu sebelum menulis kode.** Seluruh alur Layer 1 bisa dijalankan sebelum aplikasi selesai: posting destinasi + Google Form + QRIS pribadi + spreadsheet. Alasan membangun dua hal di atas adalah karena *gerbang deposit* dan *penangkapan permintaan saat toko tutup* adalah dua hal yang tidak bisa diandalkan lewat form. Jalankan satu jendela secara manual lebih dulu; bangun untuk menghapus gesekan yang benar-benar terasa.

## Yang belum bisa diungkapkan skema sekarang

| Kebutuhan alur | Kondisi skema saat ini |
|---|---|
| **Akses publik ke jendela** | `trips` hanya punya `id uuid` — tanpa slug/token; RLS hanya untuk `authenticated` dengan `owner_id = auth.uid()`. Pembeli tidak bisa melihat apa pun. |
| **Identitas pembeli lintas jendela** | `customers` adalah kontak milik satu jastiper, bukan akun. Tidak ada permukaan bagi pembeli untuk melihat riwayat dan saldonya sendiri. |
| **Destinasi sebagai kunci** | `location text` + enum `source_type`. Tidak bisa jadi kunci langganan "kabari kalau ke Jepang lagi", dan tidak bisa dipakai ulang antar-perjalanan. |
| **Kuota yang ditegakkan** | `items.quota` ada sebagai kolom, tidak ditegakkan di mana pun. Gerbang deposit hari ini menjual janji yang belum bisa ditepati. |
| **Klaim tanpa deposit kedaluwarsa** | `orders.status` mulai dari `pending_dp`, tapi tidak ada masa berlaku. Klaim yang menggantung akan mengunci kuota. |
| **Saldo / kredit** | `payments` hanya baris transaksi. Tidak ada saldo yang bisa dipakai di jendela berikutnya. |
| **Track record yang bisa diverifikasi** | Tidak ada permukaan publik, jadi anonimitas aman hari ini — tapi juga belum ada bukti apa pun yang bisa diperiksa pembeli baru. |

Yang **sudah cukup**: `trips.po_open_at` / `trips.po_close_at` memetakan langsung ke jendela 2 hari, dan `trips.dp_percent` sudah bisa diatur (default 50, diisi 75 sesuai model).

## Risiko

**R1 — "Tidak ada yang tahu siapa yang pergi" + deposit 75% adalah bentuk persis sebuah penipuan.** Ini risiko teratas, di atas apa pun yang teknis. Konsekuensi produk: **toko** harus membawa rekam jejak yang bisa diverifikasi sebagai pengganti identitas orang — jendela selesai, pembeli terlayani, sengketa, tanggal jendela pertama. Dan harus realistis: **anonimitas literal tidak mungkin.** Bukti transfer menampilkan nama pemilik rekening; paket membawa nama pengirim. Yang benar-benar bisa dijanjikan adalah *"identitas pribadi yang berangkat bukan bagian dari produk"* — identitas di level merek. Itu menuntut uang masuk ke rekening **usaha** (PT/UD/merchant), bukan rekening pribadi. Ambil deposit ke rekening pribadi, dan janji anonimitas mati pada struk pertama.

**R2 — Deposit 75% dari harga *estimasi* sistematis menagih lebih, dan itu jebakan kas.** Jastip lokal digerakkan diskon: harga aktual sering **lebih rendah** dari estimasi. Deposit 75% atas estimasi berarti hampir setiap jendela berakhir dengan operator mengutangi hampir semua pembeli — kerja manual berhari-hari, persis pekerjaan yang ingin dihindari saat libur. **Batas penerimaan: selisih ke bawah tidak boleh menuntut operator mengirim uang secara manual.** Jadikan selisih itu **kredit untuk jendela destinasi berikutnya** — sekaligus mematikan masalah refund dan menciptakan pembelian ulang yang jadi target. Refund tunai hanya atas permintaan.

**R3 — Klaim tanpa deposit mengunci kuota.** Pembeli mengklaim unit terakhir, tidak pernah deposit. Katalog tampak habis, operator tidak membeli apa pun, jendela terbuang, dan pembeli jujur ditolak. Batas penerimaan: klaim tanpa deposit kedaluwarsa dan melepas slot secara otomatis, di dalam jendela, dengan pemberitahuan.

**R4 — Toko tutup sekitar 340 hari setahun.** Katalog yang terkunci per destinasi mematikan jelajah antar-perjalanan dan tidak menyisakan apa pun untuk dikunjungi kembali. Batas penerimaan: keadaan tutup adalah formulir permintaan destinasi + barang, dan hasilnya dipakai memutuskan perjalanan berikutnya.

**R5 — Perjalanan batal atau barang tidak didapat.** Deposit yang ditahan tanpa perjalanan mengakhiri merek. Batas penerimaan: jalur pembatalan penuh harus ada dan **diuji sekali sebelum deposit pertama diterima**.

**R6 — Perhatian operator adalah sumber daya paling langka.** Kalau pembeli harus bertanya "sudah sampai mana?", WhatsApp sudah dibangun ulang dengan langkah tambahan. Batas penerimaan: status untuk pembeli bersifat swalayan; tidak ada langkah yang menuntut operator menjawab pertanyaan per pembeli selama perjalanan.

**R7 — Uang dan data pribadi di skala Layer 1.** Menahan deposit membuat operator secara praktik menjadi perantara pembayaran; `customers` menyimpan nama, nomor WA, dan alamat. Pendaftaran PSE sebelum dipakai publik dan kesiapan UU PDP adalah prasyarat untuk rupiah pertama, bukan rapikan-belakangan. PP 33/2026 berlaku 16 Januari 2027 dengan denda administratif sampai 2% pendapatan tahunan; sanksi PSE berjenjang sampai pemblokiran akses. Verifikasi jalur penagihan yang patuh sebelum jendela pertama dibuka.

**R8 — Dua mekanisme kelangkaan bertabrakan.** Batas waktu dan batas kuota adalah janji berbeda dengan mode kegagalan berbeda. Batas waktu menciptakan urgensi dan berakhir terduga; kuota menciptakan kompetisi dan berakhir dengan "habis". Batas penerimaan: pembeli selalu tahu **mana** yang menutup pintu. Mencampurnya diam-diam adalah cara "kenapa sudah tutup?" dan "kenapa habis?" menjadi keluhan — dan sengketa — yang sama.

## Kasus tepi yang menyentuh uang atau kepercayaan

- **Barang kosong setelah deposit.** Deposit baris itu kembali penuh, atau menjadi kredit **atas pilihan pembeli** — tidak pernah ditahan diam-diam.
- **Harga aktual lebih tinggi dari estimasi.** Klaim berhenti dan meminta persetujuan pembeli **sebelum dibeli**. Membeli di atas anggaran lalu menagih belakangan adalah cara tercepat kehilangan pembeli berulang.
- **Harga aktual lebih rendah dari estimasi.** Kredit otomatis; pembeli melihat saldo barunya saat serah terima.
- **Balapan kuota.** Dua pembeli, unit terakhir. Satu memegang, satu diberi tahu habis — tidak pernah dua-duanya "terkonfirmasi".
- **Deposit masuk setelah jendela tutup.** Ditolak atau ditahan sebagai kredit, tidak pernah menjadi yatim tanpa status. Uang diterima tanpa klaim yang sah adalah keadaan terburuk.
- **Pembeli sudah deposit lalu ingin ganti barang.** Diizinkan hanya sampai jendela tutup, dihitung ulang, tidak pernah ditagih dua kali.
- **Deposit ganda (dobel klik / dua perangkat).** Satu kredit, satu klaim. Pembeli yang tertagih dua kali akan menceritakannya ke seluruh grup.
- **Deposit masuk tapi tidak mengklaim barang.** Bisa dikembalikan, dengan pengingat sebelum jendela tutup.
- **Dua jendela tumpang tindih** (merencanakan perjalanan berikutnya sambil menutup yang lalu). Kredit pembeli tidak terikat destinasi dan terlihat di kedua jendela.

## Perubahan dari kanvas awal

| Blok | Sebelum | Sekarang |
|---|---|---|
| **Segmen** | Tim operasi jastiper event/mall | **Pembeli** jendela destinasi 2 hari; operator adalah batas kapasitas |
| **Masalah #1** | Kebenaran kuota di lokasi | **Komitmen bergerbang deposit** — alur tidak bisa mulai tanpa uang sebelum pembelian |
| **Solusi** | Konsol hari-H | **Jendela publik + gerbang deposit + penangkapan permintaan saat tutup** |
| **Pendapatan** | Take rate / penyelenggara (Layer 2) | Belum jadi pertanyaan. Layer 1 menghasilkan **bukti**, bukan pendapatan |
| **Metrik** | Retensi event berikutnya | **Deposit jendela kedua · 10 pembeli × 3 jendela** |
| **Kanal** | Agregator bazar Instagram | Hampir sama — posting destinasi *adalah* kanalnya, jadi tautan jendela harus bisa dibagikan ke grup WA dalam satu ketukan |
| **Keunggulan** | Belum ada | Belum ada — tapi "toko bermerek destinasi dengan rekam jejak nyata" adalah kandidat pertama yang layak dibangun |

## Uji sebelum menulis kode

1. **Apakah pembeli benar-benar mengklaim di dalam alat, atau tetap di grup WA lalu diketik ulang belakangan?** Kalau yang kedua, tesisnya mati dan yang dibangun hanyalah spreadsheet lain. Uji: satu jendela nyata, satu pembeli, amati layarnya.
2. **Maukah mereka membayar untuk gerbang deposit, atau hanya kalau gratis?** Uji: gratis di jendela 1, berbayar di jendela 2. Hitung konversi, bukan pujian.
3. **Maukah penyelenggara event mengakui toko ini?** Satu DM ke pengelola bazar. Satu "ya" lebih bernilai dari fitur apa pun.
4. **Apakah take rate 0,5% di atas QRIS 0,7% diterima?** Uji: sebutkan angkanya ke 10 pembeli besar. Kalau memicu perilaku menawar fee, jawabannya model penyelenggara.

Kalau uji 1 dan 3 gagal, kesimpulan jujurnya: ini alat sampingan yang baik, bukan usaha yang bisa diperbesar. Itu hasil yang sah — tapi mengubah apa yang dibangun, dan harus mengubahnya sekarang.

## Rujukan data

- LioJastip (Lion Parcel): 12.000+ jastiper, 1,8 jt+ pesanan tercatat, Rp96 miliar diproses, 4,9 dari 2.300+ ulasan — [lionparcel.com/liojastip](https://lionparcel.com/liojastip)
- Big Bad Wolf: sekitar 1.000 jastiper per musim; CEO menyatakan keinginan membangun sistem pendukung jastiper — [thesoutheastasiadesk.com](https://www.thesoutheastasiadesk.com/p/discount-business-literacy-inside)
- Jakarta X Beauty 2026: 100–200 pesanan per jastiper per hari, omzet belasan juta sampai ratusan juta per event — [cnnindonesia.com](https://www.cnnindonesia.com/gaya-hidup/20260704112612-277-1376787/bawa-koper-ke-jxb-2026-jastiper-kejar-orderan-se-indonesia), [wolipop.detik.com](https://wolipop.detik.com/makeup-and-skincare/d-8558632/rela-terbang-ke-jakarta-jastiper-luar-kota-raup-rp-200-juta-di-jxb-2026)
- Imperfect Sale 2026: slot belanja dibatasi 1 jam; fee flat Rp25.000/item, grup 1.000+ pembeli, profit sampai Rp30 juta sekali jalan — [observerid.com](https://observerid.com/discount-hunting-in-one-hour-the-hustle-of-jastiper-at-imperfect-sale)
- Kerugian nyata karena sistem DP: pembeli DP Rp500 rb padahal belanja Rp1,5 jt — [cnnindonesia.com](https://www.cnnindonesia.com/ekonomi/20240608091007-92-1107374/gurih-bisnis-jastip-berburu-diskon-modal-geret-koper)
- Kompetitor dan harga: JastipOS (Rp49 rb / Rp99 rb per bulan), JastipKu, Jastiper.id (gratis), Jastipr.id, Jastipmate (model kredit), NitipAja.id
- Biaya: Supabase Pro mulai $25/bulan; tarif WhatsApp utility ke +62 Rp356,65/pesan (efektif 1 Okt 2026); QRIS 0,7%, VA Rp4.000/transaksi
- Kepatuhan: UU PDP 27/2022 berlaku penuh 17 Okt 2024; PP 33/2026 berlaku 16 Jan 2027; kewajiban PSE Lingkup Privat sebelum sistem dipakai pengguna
