# Arsip Keluarga

Aplikasi web untuk mengarsipkan dokumen keluarga: KTP, KK, ijazah, kontrak kerja, STNK, dan lainnya. File tersimpan di **Google Drive Anda sendiri** dan datanya di **Google Sheets Anda sendiri**. Tidak perlu server.

### ➡️ [Buka aplikasi](https://hudanugraha.github.io/arsip-keluarga/) &nbsp;·&nbsp; [Mulai setup awal](#setup-awal) &nbsp;·&nbsp; [Jika ada masalah](#jika-ada-masalah)

![Tampilan aplikasi: Beranda, isi kategori, dan halaman dokumen](gambar/tampilan.png)

> [!TIP]
> Ingin melihat dulu? Buka aplikasinya, lalu klik **Coba dengan data contoh**. Tidak perlu memasang apa pun.

---

# Setup awal

> [!IMPORTANT]
> **Wajib dilakukan sekali sebelum aplikasi bisa dipakai**, dari laptop dengan akun **Gmail pribadi**. Akun kantor atau sekolah kadang membatasi langkah 3.
>
> Di akhir setup Anda akan punya dua hal: **link `/exec`** dan **kode keluarga**. Keduanya dipakai untuk masuk ke aplikasi di semua perangkat.

| Langkah | Yang dilakukan | Hasilnya |
|---|---|---|
| **[1](#langkah-1-pasang-skrip)** | Tempel skrip di spreadsheet kosong | Menu **Arsip Keluarga** |
| **[2](#langkah-2-siapkan-spreadsheet)** | Klik **Siapkan** dan beri izin | **Kode keluarga** |
| **[3](#langkah-3-deploy)** | Deploy sebagai aplikasi web | **Link `/exec`** |
| **[4](#langkah-4-hubungkan-aplikasi)** | Tempel link dan kode di aplikasi | Siap dipakai |

Gambar langkah 1 sampai 3 adalah ilustrasi yang disederhanakan, jadi tampilan Google yang asli bisa sedikit berbeda. Ikuti nomor di dalam gambar.

## Langkah 1: Pasang skrip

![Ilustrasi langkah 1: buka Ekstensi, Apps Script, tempel Kode.gs, lalu simpan](gambar/langkah-1-pasang-skrip.png)

1. Buat spreadsheet kosong di [sheets.new](https://sheets.new). Biarkan privat, tidak perlu dibagikan. Klik **Ekstensi**.
2. Klik **Apps Script**.
3. Buka [`Kode.gs`](Kode.gs) dan salin seluruh isinya dengan tombol **Copy raw file** di kanan atas. Hapus isi editor Apps Script, lalu tempel di sana.
4. Simpan dengan **Ctrl + S**.

## Langkah 2: Siapkan spreadsheet

![Ilustrasi langkah 2: klik menu Arsip Keluarga, Siapkan, lalu catat kode keluarga](gambar/langkah-2-siapkan.png)

1. Kembali ke spreadsheet, **muat ulang halamannya**, dan tunggu menu **Arsip Keluarga** muncul.
2. Klik **Siapkan**. Google akan meminta izin, lihat panduan di bawah.
3. Catat **kode keluarga** yang muncul. Jika belum muncul setelah memberi izin, klik **Siapkan** sekali lagi.

Semua sheet, kolom, dan folder Drive **Arsip Dokumen Keluarga** dibuat otomatis.

### Saat muncul "Google belum memverifikasi aplikasi ini"

![Ilustrasi izin: klik Buka Project (tidak aman), bukan alamat email, lalu pilih semua izin](gambar/langkah-2-izin.png)

1. Klik **Lanjutan**, jika ada.
2. Klik **Buka Project ... (tidak aman)** di baris paling bawah. Jangan klik alamat emailnya, karena yang terbuka malah aplikasi email.
3. Pada daftar izin, centang **Pilih semua**.
4. Klik **Lanjutkan**.

> [!NOTE]
> Peringatan ini muncul karena skripnya Anda pasang sendiri dan belum pernah diperiksa Google. Pastikan alamat email developer yang tertulis adalah **akun Anda sendiri**. Skrip ini memang bisa mengakses Google Drive Anda, dan seluruh isinya bisa dibaca di [`Kode.gs`](Kode.gs).

## Langkah 3: Deploy

![Ilustrasi langkah 3: Deployment baru, Jalankan sebagai Saya, akses Siapa saja, salin link exec](gambar/langkah-3-deploy.png)

1. Di Apps Script, klik **Deploy** di kanan atas.
2. Pilih **Deployment baru**. Klik ikon roda gigi, lalu pilih **Aplikasi web**.
3. Pada **Jalankan sebagai**, pilih **Saya**.
4. Pada **Yang memiliki akses**, pilih **Siapa saja**.
5. Klik **Deploy**, lalu salin link yang berakhiran `/exec`.

> [!WARNING]
> Pilih **Siapa saja**, bukan "Siapa saja yang memiliki Akun Google". Ini penyebab paling sering aplikasi tidak bisa terhubung. Data Anda tetap terlindungi, karena skrip menolak semua permintaan tanpa kode keluarga.

## Langkah 4: Hubungkan aplikasi

![Tangkapan layar langkah 4: tempel link dan kode, pilih profil, lalu siap dipakai](gambar/langkah-4-hubungkan.png)

1. Buka [aplikasinya](https://hudanugraha.github.io/arsip-keluarga/), tempel link `/exec` dan kode keluarga, lalu klik **Hubungkan**.
2. Tambahkan nama anggota keluarga, lalu pilih profil Anda.
3. Selesai. Di HP atau perangkat lain, ulangi langkah 4 saja dengan **link dan kode yang sama**.

> [!CAUTION]
> Jangan membagikan link dan kode di tempat umum. Siapa pun yang punya keduanya bisa membuka semua dokumen keluarga Anda.

### Pasang seperti aplikasi (opsional)

Aplikasi ini bisa dipasang di layar utama, lengkap dengan ikonnya, dan terbuka tanpa bilah browser.

- **Android (Chrome):** klik **Pasang** di Beranda atau menu Akun. Jika tombolnya tidak muncul, buka menu titik tiga > **Instal aplikasi** atau **Tambahkan ke layar utama**.
- **iPhone (Safari):** **Bagikan > Tambah ke Layar Utama**. Link dan kode dimasukkan sekali lagi di aplikasi yang terpasang.
- **Laptop (Chrome atau Edge):** klik ikon pasang di ujung kanan bilah alamat.

### Setelah setup selesai (opsional)

Pengingat masa berlaku bisa dikirim lewat [email](#pengingat-lewat-email-opsional), [Telegram](#pengingat-lewat-telegram-opsional), atau [Google Kalender](#sinkron-ke-google-kalender-opsional).

---

## Fitur

- Bisa dipasang di Android, iPhone, dan laptop seperti aplikasi biasa.
- Foto dokumen langsung dari HP. Beberapa foto digabung menjadi satu PDF.
- Unggah file dari perangkat, atau salin dari link Google Drive.
- Potong dan luruskan foto dokumen yang miring sebelum disimpan.
- Riwayat versi: STNK atau SIM yang lama tetap bisa dibuka setelah diperbarui.
- Terbuka seketika. Daftar dan dokumen yang pernah dibuka disimpan di perangkat.
- Gambar kecil di daftar dokumen, dengan tampilan daftar atau kotak. Bisa disamarkan di tempat umum.
- Pratinjau PDF dan foto di dalam aplikasi, tanpa mengunduh.
- Bagikan file langsung ke WhatsApp, email, dan aplikasi lain.
- Isi kategori dikelompokkan per pemilik, dengan dokumen Keluarga paling atas. Dokumen yang paling cepat habis masa berlakunya selalu di urutan pertama.
- Kategori, pencarian, dan saringan menurut pemilik.
- Daftar dokumen yang masa berlakunya habis dalam 90 hari.
- Pengingat lewat email, dikirim otomatis dari akun Gmail Anda sendiri.
- Pengingat lewat bot Telegram milik sendiri.
- Sinkron ke Google Kalender, jadi pengingat muncul sebagai notifikasi di HP.
- Profil dan avatar untuk setiap anggota keluarga.
- Tujuh tema, termasuk mode gelap.
- Ikon dan avatar yang bergerak. Bisa dimatikan di menu Akun.

## Memperbarui dokumen seperti STNK

Buka dokumennya, tekan **Perbarui versi**, lalu tambahkan file dan tanggal yang baru. Versi sebelumnya pindah ke **Riwayat versi** di halaman yang sama dan tetap bisa dilihat, dibagikan, atau dihapus.

Untuk memperbaiki salah ketik atau hasil foto yang kurang jelas, gunakan **Ubah**. Saat file diganti lewat **Ubah**, hilangkan centang **simpan yang lama di Riwayat versi** jika file sebelumnya tidak diperlukan.

## Pengingat lewat email (opsional)

1. Di spreadsheet, klik **Arsip Keluarga > Aktifkan pengingat email**.
2. Beri izin. Jika ada daftar izin yang bisa dicentang, centang semuanya. Jika pesan "Pengingat email aktif" belum muncul, klik menunya sekali lagi.
3. Isi alamat email di sheet **Anggota**, kolom **Email**.
4. Klik **Arsip Keluarga > Kirim email percobaan** dan periksa kotak masuk Anda.

Skrip memeriksa dokumen setiap hari sekitar pukul 07.00 dan mengirim email saat tersisa 90, 30, dan 7 hari, serta pada hari terakhir. Hanya dokumen yang **Berlaku Sampai**-nya diisi yang diingatkan.

- Dokumen milik seseorang dikirim ke emailnya. Dokumen **Keluarga** dikirim ke semua anggota.
- Anggota yang emailnya kosong diwakili oleh akun pemilik arsip.
- File tidak dilampirkan. Email hanya berisi nama dokumen, pemilik, dan tanggalnya.

Untuk mengubah jadwalnya, ganti `HARI_PENGINGAT` dan `JAM_PENGINGAT` di `Kode.gs`, simpan, lalu klik **Aktifkan pengingat email** lagi. Jika memakai alamat web sendiri, ganti juga `ALAMAT_APLIKASI`.

## Pengingat lewat Telegram (opsional)

1. Di Telegram, buka [@BotFather](https://t.me/BotFather), kirim `/newbot`, lalu ikuti petunjuknya. Username bot harus berakhiran `bot`.
2. Salin token yang diberikan.
3. Di spreadsheet, klik **Arsip Keluarga > Telegram > 1. Pasang bot**, beri izin, lalu tempel tokennya.
4. Klik **2. Tampilkan link anggota** dan kirim setiap link ke orangnya. Mereka membukanya di HP dan menekan **Start**.
5. Klik **3. Periksa sambungan** dalam 24 jam setelah mereka menekan **Start**.
6. Klik **Kirim pesan percobaan**.

Jadwal dan isinya sama dengan pengingat email. Anggota yang belum tersambung diwakili oleh anggota tersambung yang paling atas di sheet Anggota.

Token bot adalah rahasia. Jika bocor, buka @BotFather, kirim `/revoke`, lalu pasang token yang baru.

## Sinkron ke Google Kalender (opsional)

1. Di spreadsheet, klik **Arsip Keluarga > Aktifkan Google Kalender**.
2. Beri izin. Jika ada daftar izin yang bisa dicentang, centang semuanya. Jika pesan "Google Kalender aktif" belum muncul, klik menunya sekali lagi.
3. Buka [calendar.google.com](https://calendar.google.com) dan bagikan kalender **Arsip Keluarga** ke anggota keluarga dengan izin melihat semua detail acara.

Setiap dokumen yang punya **Berlaku Sampai** mendapat acara **Mulai urus** 30 hari sebelumnya dan acara di hari terakhirnya. Kalender dicocokkan dengan arsip setiap hari sekitar pukul 07.00. Untuk memperbaruinya saat itu juga, klik **Perbarui kalender sekarang**.

- Sinkronnya satu arah. Ubah tanggal lewat aplikasi, bukan di kalender.
- Dokumen dalam kategori yang *Tampil Untuk*-nya `Pemilik` tidak dimasukkan, karena kalendernya dibagikan.
- Notifikasi bawaan hanya berlaku untuk pemilik arsip. Anggota lain mengatur notifikasi kalender itu di akunnya masing-masing.

## Menyalin dokumen dari link Google Drive

Tempel link file di form **Tambah dokumen**. Jika file ada di akun Google lain, bagikan dulu sebagai **Pelihat** ke akun pemilik arsip. Setelah tersalin, aksesnya boleh dicabut. File asli tidak berubah.

Jenis file yang didukung adalah PDF, foto, Word, dan Excel, maksimal 15 MB. Google Docs, Sheets, dan Slides disalin sebagai PDF. Link folder belum didukung.

## Mengatur kategori dan anggota

Ubah langsung di spreadsheet:

- **Sheet Kategori:** kolom *Tampil Untuk* diisi `Semua`, atau `Pemilik` agar dokumen hanya tampil di profil pemiliknya.
- **Sheet Anggota:** nama anggota dan alamat email untuk pengingat.

Jangan mengubah kolom ID, ID File, Avatar, Telegram, Pengingat Terkirim, dan Telegram Terkirim. Hapus dokumen lewat aplikasi, bukan langsung dari Drive.

## Memperbarui skrip

1. Ganti seluruh isi editor Apps Script dengan `Kode.gs` yang terbaru, lalu simpan.
2. Muat ulang spreadsheet. Jika memakai menu baru yang meminta izin, beri izinnya dulu sebelum deploy.
3. Buka **Deploy > Kelola deployment** dan klik ikon pensil.
4. Pada **Versi**, pilih **Versi baru**, lalu klik **Deploy**.

Jangan memilih **Deployment baru**, karena link `/exec` akan berubah.

## Isi repositori

| File | Fungsi |
|---|---|
| `index.html` | Aplikasinya |
| `Kode.gs` | Skrip penghubung yang dipasang di Google Sheets |
| `manifest.webmanifest`, `sw.js` | Supaya aplikasi bisa dipasang di HP dan laptop |
| `gambar/` | Ikon aplikasi dan gambar panduan di halaman ini |
| `pdfjs/` | [PDF.js](https://mozilla.github.io/pdf.js/) 4.10.38 dari Mozilla (lisensi Apache 2.0), untuk pratinjau PDF |

## Memasang aplikasi di GitHub Pages

1. Fork atau salin repositori ini.
2. Buka **Settings > Pages**.
3. Pada **Branch**, pilih `main` dan `/ (root)`, lalu klik **Save**.

Aplikasi akan tersedia di `https://NAMA-AKUN.github.io/arsip-keluarga/`.

## Jika ada masalah

| Pesan atau gejala | Solusi |
|---|---|
| Halaman tidak bisa menghubungi Google | Periksa internet. Jangan membuka aplikasi dari pratinjau chat atau email. |
| Google terjangkau, tetapi skripnya menolak | Atur akses deployment ke **Siapa saja**. |
| Skrip masih versi lama | Ikuti [Memperbarui skrip](#memperbarui-skrip). Pastikan memilih **Versi baru**. |
| Kode keluarga salah | Lihat kodenya di menu **Arsip Keluarga > Lihat kode keluarga**. |
| Pratinjau PDF tidak tampil | Buka aplikasi lewat alamat web, bukan dari file di laptop. Pastikan folder `pdfjs` ikut diunggah. |
| Tombol Bagikan malah mengunduh file | Browser atau jenis filenya tidak mendukung bagikan langsung. Lampirkan file yang terunduh. |
| File dari link tidak bisa dibuka | Bagikan file itu ke akun pemilik arsip. |

## Keamanan

- **Jaga link `/exec` dan kode keluarga.** Siapa pun yang punya keduanya bisa membuka semua dokumen. Jangan menuliskannya di repositori, issue, atau tempat umum.
- Link dan kode tersimpan tanpa enkripsi di browser perangkat yang dipakai. Gunakan hanya di perangkat pribadi.
- Salinan daftar dan dokumen yang pernah dibuka juga tersimpan di browser, paling banyak sekitar 100 MB. Di perangkat yang dipakai bersama, matikan **Simpan salinan di perangkat ini** di menu Akun. **Putuskan perangkat ini** juga menghapusnya.
- Jika perangkat hilang atau kode bocor, pilih **Arsip Keluarga > Ganti kode keluarga** di spreadsheet. Kode lama langsung tidak berlaku.
- File yang sudah dibagikan tidak bisa ditarik kembali. Periksa penerimanya sebelum mengirim.
- Dokumen Keluarga bisa diubah semua anggota. Dokumen lain hanya bisa diubah atau dihapus dari profil pemiliknya.
- Pemisahan dokumen dan hak ubah per profil hanya berlaku di tampilan aplikasi. Setiap orang yang punya kode bisa berpindah profil.
- Aktifkan verifikasi 2 langkah di akun Google pemilik arsip.
