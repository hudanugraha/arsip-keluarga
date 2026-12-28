# Arsip Keluarga

Aplikasi web untuk mengarsipkan dokumen keluarga: KTP, KK, ijazah, kontrak kerja, STNK, dan lainnya. File tersimpan di **Google Drive Anda sendiri** dan datanya di **Google Sheets Anda sendiri**. Tidak perlu server.

## Fitur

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

Ingin melihat dulu? Buka aplikasinya, lalu klik **Coba dengan data contoh**.

## Isi repositori

| File | Fungsi |
|---|---|
| `index.html` | Aplikasinya |
| `Kode.gs` | Skrip penghubung yang dipasang di Google Sheets |
| `pdfjs/` | [PDF.js](https://mozilla.github.io/pdf.js/) 4.10.38 dari Mozilla (lisensi Apache 2.0), untuk pratinjau PDF |

## Tutorial pemasangan

Yang diperlukan: laptop dan akun Gmail pribadi. Akun kantor atau sekolah kadang membatasi langkah 3.

### 1. Pasang skrip di spreadsheet

1. Buat spreadsheet kosong di [sheets.new](https://sheets.new). Biarkan privat, tidak perlu dibagikan.
2. Buka **Ekstensi > Apps Script**.
3. Hapus isi editor, lalu tempel seluruh isi [`Kode.gs`](Kode.gs).
4. Simpan dengan **Ctrl + S**.

### 2. Siapkan spreadsheet

1. Kembali ke spreadsheet dan muat ulang halamannya.
2. Tunggu menu **Arsip Keluarga** muncul, lalu klik **Siapkan**.
3. Beri izin. Jika muncul peringatan bahwa Google belum memverifikasi aplikasi ini, pilih **Lanjutan**, lalu lanjutkan. Peringatan itu muncul karena skripnya dipasang sendiri.
4. Jika kode belum muncul setelah memberi izin, klik **Siapkan** sekali lagi.
5. Catat **kode keluarga** yang muncul.

Semua sheet, kolom, dan folder Drive **Arsip Dokumen Keluarga** dibuat otomatis.

### 3. Deploy skrip

1. Di Apps Script, klik **Deploy > Deployment baru**.
2. Klik ikon roda gigi, lalu pilih **Aplikasi web**.
3. Isi pengaturannya:
   - **Jalankan sebagai:** Saya
   - **Yang memiliki akses:** Siapa saja (bukan "Siapa saja yang memiliki Akun Google")
4. Klik **Deploy**, lalu salin link yang berakhiran `/exec`.

### 4. Hubungkan aplikasi

1. Buka aplikasinya.
2. Tempel link `/exec` dan kode keluarga, lalu klik **Hubungkan**.
3. Tambahkan nama anggota keluarga dan pilih profil Anda.

Di perangkat lain, ulangi langkah 4 dengan link dan kode yang sama.

### 5. Pasang di layar utama HP (opsional)

- **Android (Chrome):** menu titik tiga > **Tambahkan ke layar utama**.
- **iPhone (Safari):** **Bagikan > Tambah ke Layar Utama**.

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
