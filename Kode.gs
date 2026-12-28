/**
 * ARSIP KELUARGA: skrip penghubung antara aplikasi, Google Sheets, dan Google Drive.
 * Tempel seluruh isi file ini di spreadsheet kosong: Ekstensi > Apps Script.
 */

const VERSI = 4; // aplikasi memeriksa angka ini untuk tahu apakah skrip sudah diperbarui

const SKEMA = {
  Dokumen: ['ID', 'Nama', 'Kategori', 'Pemilik', 'Tanggal Terbit', 'Berlaku Sampai', 'Lokasi Asli',
    'Tag', 'Catatan', 'Nama File', 'Link File', 'ID File', 'Dibuat', 'Diubah', 'Link Luar'],
  Anggota: ['Nama', 'Avatar'],
  Kategori: ['Nama', 'Tampil Untuk'],
};

// "Pemilik" = hanya tampil di profil pemiliknya. "Semua" = tampil di semua profil.
const KATEGORI_AWAL = [
  ['Identitas & keluarga', 'Semua'],
  ['Kesehatan', 'Semua'],
  ['Pendidikan', 'Pemilik'],
  ['Pekerjaan', 'Pemilik'],
  ['Keuangan & pajak', 'Semua'],
  ['Aset & kendaraan', 'Semua'],
];

// Kolom yang boleh diisi aplikasi. Kolom lain hanya diisi oleh skrip ini.
const KOLOM_ISIAN = ['Nama', 'Kategori', 'Pemilik', 'Tanggal Terbit', 'Berlaku Sampai', 'Lokasi Asli', 'Tag', 'Catatan', 'Link Luar'];
const JENIS_FILE = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' };
const UKURAN_MAKS = 15 * 1024 * 1024;
// Jenis tambahan yang boleh disalin dari link Google Drive.
const JENIS_LINK = Object.assign({
  'image/heic': 'heic', 'image/webp': 'webp', 'application/msword': 'doc', 'application/vnd.ms-excel': 'xls',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
}, JENIS_FILE);
const JENIS_GOOGLE = ['document', 'spreadsheet', 'presentation'].map(j => 'application/vnd.google-apps.' + j);
const LINK_DRIVE = /^https:\/\/(drive|docs)\.google\.com\//i;

/* ---------- Menu di spreadsheet ---------- */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Arsip Keluarga')
    .addItem('Siapkan', 'siapkan')
    .addItem('Lihat kode keluarga', 'lihatKode')
    .addItem('Ganti kode keluarga', 'gantiKode')
    .addToUi();
}

function siapkan() {
  const props = PropertiesService.getScriptProperties();
  props.setProperty('SPREADSHEET', SpreadsheetApp.getActiveSpreadsheet().getId());
  if (!props.getProperty('KODE')) props.setProperty('KODE', kodeBaru_());
  Object.keys(SKEMA).forEach(tabel_);
  folder_();
  lihatKode();
}

function lihatKode() {
  const kode = PropertiesService.getScriptProperties().getProperty('KODE');
  SpreadsheetApp.getUi().alert(kode
    ? 'Kode keluarga: ' + kode + '\n\nBerikan hanya kepada anggota keluarga.'
    : 'Jalankan menu "Siapkan" dulu.');
}

function gantiKode() {
  PropertiesService.getScriptProperties().setProperty('KODE', kodeBaru_());
  lihatKode();
}

function kodeBaru_() {
  return Utilities.getUuid().replace(/-/g, '').slice(0, 12).toUpperCase().match(/.{4}/g).join('-');
}

/* ---------- Pintu masuk aplikasi ---------- */

function doGet() {
  return ContentService.createTextOutput('Penghubung Arsip Keluarga aktif. Tempel link ini di aplikasi.');
}

function doPost(e) {
  let hasil;
  try {
    const minta = JSON.parse(e.postData.contents);
    const kode = PropertiesService.getScriptProperties().getProperty('KODE');
    if (!kode) throw new Error('Spreadsheet belum disiapkan. Jalankan menu Arsip Keluarga > Siapkan.');
    if (String(minta.kode || '').trim().toUpperCase() !== kode) throw new Error('Kode keluarga salah.');
    const aksi = { muat: muat_, simpan: simpan_, hapus: hapus_, file: file_, tambahAnggota: tambahAnggota_, avatar: avatar_ };
    if (!Object.prototype.hasOwnProperty.call(aksi, minta.aksi)) throw new Error('Perintah tidak dikenal.');
    hasil = { ok: true, data: aksi[minta.aksi](minta.data || {}) };
  } catch (err) {
    hasil = { ok: false, pesan: err.message };
  }
  return ContentService.createTextOutput(JSON.stringify(hasil)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- Perintah ---------- */

function muat_() {
  const avatar = {};
  baca_('Anggota').forEach(r => { if (r['Nama'] && r['Avatar']) avatar[r['Nama']] = r['Avatar']; });
  return {
    avatar: avatar,
    versi: VERSI,
    anggota: baca_('Anggota').map(r => r['Nama']).filter(String),
    kategori: baca_('Kategori').filter(r => r['Nama'])
      .map(r => ({ nama: r['Nama'], pribadi: r['Tampil Untuk'].trim().toLowerCase() === 'pemilik' })),
    dokumen: baca_('Dokumen').filter(r => r['ID'] && r['Nama']).map(untukAplikasi_),
  };
}

function simpan_(data) {
  const id = String(data.id || '');
  if (!/^[\w-]{8,64}$/.test(id)) throw new Error('ID dokumen tidak sah.');
  const isian = {};
  KOLOM_ISIAN.forEach(k => { isian[k] = String((data.isian || {})[k] || '').trim().slice(0, 1000); });
  const link = isian['Link Luar'];
  if (link && !/^https:\/\/\S+$/i.test(link)) throw new Error('Link harus diawali https://');

  // File disalin bila linknya baru, atau bila dokumen belum punya file.
  const dulu = baca_('Dokumen').find(r => r['ID'] === id);
  const perluSalin = LINK_DRIVE.test(link) && !data.file && !(dulu && dulu['ID File'] && dulu['Link Luar'] === link);
  const asal = perluSalin ? fileDariLink_(link) : null;
  if (asal && !isian['Nama']) isian['Nama'] = asal.getName().replace(/\.[a-z0-9]{2,5}$/i, '').slice(0, 200);
  if (!isian['Nama']) throw new Error('Nama dokumen wajib diisi.');
  const namaFile = (isian['Pemilik'] + ' - ' + isian['Nama']).replace(/[\\/:*?"<>|]/g, ' ') + '.';

  let blob = null;
  if (data.file) {
    const ekstensi = JENIS_FILE[data.file.jenis];
    if (!ekstensi) throw new Error('File harus PDF, JPG, atau PNG.');
    const isi = Utilities.base64Decode(data.file.isi);
    if (isi.length > UKURAN_MAKS) throw new Error('Ukuran file maksimal 15 MB.');
    blob = Utilities.newBlob(isi, data.file.jenis, namaFile + ekstensi);
  }

  return denganKunci_(() => {
    const lama = baca_('Dokumen').find(r => r['ID'] === id);
    const sekarang = new Date().toISOString();
    const baris = Object.assign({}, lama || { ID: id, Dibuat: sekarang }, isian, { Diubah: sekarang });
    let fileBaru = null;
    if (blob || asal) {
      fileBaru = blob ? folder_().createFile(blob) : salin_(asal, namaFile);
      baris['Nama File'] = fileBaru.getName();
      baris['Link File'] = fileBaru.getUrl();
      baris['ID File'] = fileBaru.getId();
    }
    try {
      tulis_('Dokumen', baris, lama && lama._baris);
    } catch (err) {
      if (fileBaru) fileBaru.setTrashed(true);
      throw err;
    }
    if (fileBaru && lama) buangFile_(lama['ID File']);
    return untukAplikasi_(baris);
  });
}

// Mengambil file dari link Google Drive. File asli hanya dibaca, tidak diubah.
function fileDariLink_(link) {
  if (/\/folders\//.test(link)) throw new Error('Itu link folder. Tempel link satu file.');
  const id = (/\/d\/([\w-]{10,})/.exec(link) || /[?&]id=([\w-]{10,})/.exec(link) || [])[1];
  if (!id) throw new Error('Link file tidak dikenali. Salin lagi lewat Bagikan > Salin link.');
  const kunci = (/[?&]resourcekey=([\w-]+)/.exec(link) || [])[1];
  let file;
  try {
    file = kunci ? DriveApp.getFileByIdAndResourceKey(id, kunci) : DriveApp.getFileById(id);
    if (file.getMimeType() === 'application/vnd.google-apps.shortcut') file = DriveApp.getFileById(file.getTargetId());
  } catch (err) {
    throw new Error('File tidak bisa dibuka. Bagikan dulu file itu ke akun pemilik arsip' + emailPemilik_() + ', lalu coba lagi.');
  }
  const jenis = file.getMimeType();
  if (!JENIS_LINK[jenis] && JENIS_GOOGLE.indexOf(jenis) < 0) throw new Error('Jenis file ini belum didukung. Gunakan PDF, foto, Word, Excel, atau Google Docs.');
  if (file.getSize() > UKURAN_MAKS) throw new Error('Ukuran file maksimal 15 MB.');
  return file;
}

function salin_(asal, namaFile) {
  const jenis = asal.getMimeType();
  try {
    // Google Docs, Sheets, dan Slides disimpan sebagai PDF.
    if (JENIS_GOOGLE.indexOf(jenis) >= 0) return folder_().createFile(asal.getAs('application/pdf').setName(namaFile + 'pdf'));
    return asal.makeCopy(namaFile + JENIS_LINK[jenis], folder_());
  } catch (err) {
    throw new Error('File tidak bisa disalin. Mungkin pemiliknya melarang unduh dan salin, atau Drive arsip penuh.');
  }
}

function emailPemilik_() {
  try { return ' (' + DriveApp.getRootFolder().getOwner().getEmail() + ')'; } catch (err) { return ''; }
}

function hapus_(data) {
  return denganKunci_(() => {
    const lama = baca_('Dokumen').find(r => r['ID'] === data.id);
    if (!lama) return true;
    tabel_('Dokumen').deleteRow(lama._baris);
    buangFile_(lama['ID File']); // masuk ke Sampah Drive, masih bisa dipulihkan
    return true;
  });
}

function file_(data) {
  const dok = baca_('Dokumen').find(r => r['ID'] === data.id);
  if (!dok || !dok['ID File']) throw new Error('Dokumen ini tidak punya file.');
  const blob = DriveApp.getFileById(dok['ID File']).getBlob();
  return { nama: dok['Nama File'], jenis: blob.getContentType(), isi: Utilities.base64Encode(blob.getBytes()) };
}

function tambahAnggota_(data) {
  const nama = String(data.nama || '').trim().slice(0, 40);
  if (!nama) throw new Error('Nama wajib diisi.');
  return denganKunci_(() => {
    const ada = baca_('Anggota').some(r => r['Nama'].toLowerCase() === nama.toLowerCase());
    if (ada || nama.toLowerCase() === 'keluarga') throw new Error('Nama itu sudah dipakai.');
    tulis_('Anggota', { Nama: nama });
    return nama;
  });
}

// Avatar berupa nama gambar bawaan aplikasi, atau foto kecil yang disimpan langsung di sel.
function avatar_(data) {
  const isi = String(data.avatar || '');
  if (isi.length > 45000) throw new Error('Foto avatar terlalu besar.');
  if (isi && !/^([a-z]{2,20}|data:image\/jpeg;base64,[A-Za-z0-9+\/=]+)$/.test(isi)) throw new Error('Avatar tidak dikenali.');
  return denganKunci_(() => {
    const baris = baca_('Anggota').find(r => r['Nama'] === data.nama);
    if (!baris) throw new Error('Anggota tidak ditemukan.');
    tulis_('Anggota', Object.assign({}, baris, { Avatar: isi }), baris._baris);
    return isi;
  });
}

/* ---------- Pembantu ---------- */

function untukAplikasi_(r) {
  const d = { id: r['ID'], adaFile: !!r['ID File'], namaFile: r['Nama File'] || '' };
  KOLOM_ISIAN.forEach(k => { d[k] = r[k] || ''; });
  return d;
}

function denganKunci_(kerja) {
  const kunci = LockService.getScriptLock();
  if (!kunci.tryLock(20000)) throw new Error('Sedang dipakai anggota lain. Coba lagi sebentar.');
  try {
    const hasil = kerja();
    SpreadsheetApp.flush();
    return hasil;
  } finally {
    kunci.releaseLock();
  }
}

// Membuka sheet. Sheet atau kolom yang belum ada dibuat otomatis.
function tabel_(nama) {
  const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SPREADSHEET'));
  let sheet = ss.getSheetByName(nama);
  const baru = !sheet;
  if (baru) {
    sheet = ss.insertSheet(nama);
    sheet.getRange(1, 1, sheet.getMaxRows(), SKEMA[nama].length).setNumberFormat('@');
  }
  const judul = judul_(sheet);
  const kurang = SKEMA[nama].filter(k => judul.indexOf(k) < 0);
  if (kurang.length) {
    sheet.getRange(1, judul.length + 1, 1, kurang.length).setValues([kurang]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  if (baru && nama === 'Kategori') KATEGORI_AWAL.forEach(k => tulis_(nama, { 'Nama': k[0], 'Tampil Untuk': k[1] }));
  return sheet;
}

function judul_(sheet) {
  const n = sheet.getLastColumn();
  return n ? sheet.getRange(1, 1, 1, n).getDisplayValues()[0] : [];
}

function baca_(nama) {
  const nilai = tabel_(nama).getDataRange().getDisplayValues();
  return nilai.slice(1).map((baris, i) => {
    const r = { _baris: i + 2 };
    nilai[0].forEach((k, j) => { if (k) r[k] = baris[j].replace(/^'=/, '='); });
    return r;
  });
}

function tulis_(nama, data, noBaris) {
  const sheet = tabel_(nama);
  // Tanda ' mencegah teks yang diawali "=" dijalankan sebagai rumus.
  const nilai = judul_(sheet).map(k => String(data[k] || '').replace(/^=/, "'="));
  const no = noBaris || sheet.getLastRow() + 1;
  if (no > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 100);
  sheet.getRange(no, 1, 1, nilai.length).setNumberFormat('@').setValues([nilai]);
}

function folder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('FOLDER');
  if (id) {
    try {
      const f = DriveApp.getFolderById(id);
      if (!f.isTrashed()) return f;
    } catch (err) { /* folder hilang, buat lagi di bawah */ }
  }
  const baru = DriveApp.createFolder('Arsip Dokumen Keluarga');
  props.setProperty('FOLDER', baru.getId());
  return baru;
}

function buangFile_(id) {
  if (!id) return;
  try { DriveApp.getFileById(id).setTrashed(true); } catch (err) { /* sudah tidak ada */ }
}
