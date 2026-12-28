# Arsip Keluarga

Aplikasi web untuk mengarsipkan dokumen keluarga: KTP, KK, ijazah, kontrak kerja, STNK, dan lainnya. File tersimpan di **Google Drive Anda sendiri** dan datanya di **Google Sheets Anda sendiri**. Tidak perlu server.

## Fitur

- Foto dokumen langsung dari HP. Beberapa foto digabung menjadi satu PDF.
- Unggah file dari perangkat, atau salin dari link Google Drive.
- Pratinjau PDF dan foto di dalam aplikasi, tanpa mengunduh.
- Bagikan file langsung ke WhatsApp, email, dan aplikasi lain.
- Kategori, pencarian, dan saringan menurut pemilik.
- Daftar dokumen yang masa berlakunya habis dalam 90 hari.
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

## Menyalin dokumen dari link Google Drive

Tempel link file di form **Tambah dokumen**. Jika file ada di akun Google lain, bagikan dulu sebagai **Pelihat** ke akun pemilik arsip. Setelah tersalin, aksesnya boleh dicabut. File asli tidak berubah.

Jenis file yang didukung adalah PDF, foto, Word, dan Excel, maksimal 15 MB. Google Docs, Sheets, dan Slides disalin sebagai PDF. Link folder belum didukung.

## Mengatur kategori dan anggota

Ubah langsung di spreadsheet:

- **Sheet Kategori:** kolom *Tampil Untuk* diisi `Semua`, atau `Pemilik` agar dokumen hanya tampil di profil pemiliknya.
- **Sheet Anggota:** daftar nama anggota.

Jangan mengubah kolom ID, ID File, dan Avatar. Hapus dokumen lewat aplikasi, bukan langsung dari Drive.

## Memperbarui skrip

1. Ganti seluruh isi editor Apps Script dengan `Kode.gs` yang terbaru, lalu simpan.
2. Buka **Deploy > Kelola deployment** dan klik ikon pensil.
3. Pada **Versi**, pilih **Versi baru**, lalu klik **Deploy**.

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
- Jika perangkat hilang atau kode bocor, pilih **Arsip Keluarga > Ganti kode keluarga** di spreadsheet. Kode lama langsung tidak berlaku.
- File yang sudah dibagikan tidak bisa ditarik kembali. Periksa penerimanya sebelum mengirim.
- Pemisahan dokumen per profil hanya soal tampilan. Setiap orang yang punya kode bisa berpindah profil.
- Aktifkan verifikasi 2 langkah di akun Google pemilik arsip.
