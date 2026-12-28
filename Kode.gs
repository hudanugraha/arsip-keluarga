/**
 * ARSIP KELUARGA: skrip penghubung antara aplikasi, Google Sheets, dan Google Drive.
 * Tempel seluruh isi file ini di spreadsheet kosong: Ekstensi > Apps Script.
 */

const VERSI = 9; // aplikasi memeriksa angka ini untuk tahu apakah skrip sudah diperbarui

const SKEMA = {
  Dokumen: ['ID', 'Nama', 'Kategori', 'Pemilik', 'Tanggal Terbit', 'Berlaku Sampai', 'Lokasi Asli',
    'Tag', 'Catatan', 'Nama File', 'Link File', 'ID File', 'Dibuat', 'Diubah', 'Link Luar', 'Pengingat Terkirim', 'Telegram Terkirim'],
  Anggota: ['Nama', 'Avatar', 'Email', 'Telegram'],
  Kategori: ['Nama', 'Tampil Untuk'],
  Riwayat: ['ID', 'ID Dokumen', 'Tanggal Terbit', 'Berlaku Sampai', 'Nama File', 'Link File', 'ID File', 'Disimpan'],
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

// Pengingat email: berapa hari sebelum masa berlaku habis, dan jam kirimnya.
const HARI_PENGINGAT = [90, 30, 7, 0];
const JAM_PENGINGAT = 7;
const NAMA_KALENDER = 'Arsip Keluarga';
const HARI_MULAI_URUS = 30; // acara "Mulai urus" dibuat sekian hari sebelum masa berlaku habis
const ALAMAT_APLIKASI = 'https://hudanugraha.github.io/arsip-keluarga/'; // ganti bila memakai alamat sendiri

/* ---------- Menu di spreadsheet ---------- */

function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('Arsip Keluarga')
    .addItem('Siapkan', 'siapkan')
    .addItem('Lihat kode keluarga', 'lihatKode')
    .addItem('Ganti kode keluarga', 'gantiKode')
    .addSeparator()
    .addItem('Aktifkan pengingat email', 'aktifkanPengingat')
    .addItem('Kirim email percobaan', 'kirimPercobaan')
    .addItem('Matikan pengingat email', 'matikanPengingat')
    .addSeparator()
    .addItem('Aktifkan Google Kalender', 'aktifkanKalender')
    .addItem('Perbarui kalender sekarang', 'perbaruiKalender')
    .addItem('Matikan Google Kalender', 'matikanKalender')
    .addSeparator()
    .addSubMenu(ui.createMenu('Telegram')
      .addItem('1. Pasang bot', 'pasangBot')
      .addItem('2. Tampilkan link anggota', 'linkTelegram')
      .addItem('3. Periksa sambungan', 'periksaTelegram')
      .addSeparator()
      .addItem('Kirim pesan percobaan', 'percobaanTelegram')
      .addItem('Matikan Telegram', 'matikanTelegram'))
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

/* ---------- Pengingat email ---------- */

function aktifkanPengingat() {
  const ui = SpreadsheetApp.getUi();
  if (!PropertiesService.getScriptProperties().getProperty('SPREADSHEET')) return ui.alert('Jalankan menu "Siapkan" dulu.');
  tabel_('Dokumen'); tabel_('Anggota'); // menambahkan kolom baru bila belum ada
  buatJadwal_('kirimPengingat');
  ui.alert('Pengingat email aktif.\n\nSkrip memeriksa dokumen setiap hari sekitar pukul ' + JAM_PENGINGAT + '.00 (' + Session.getScriptTimeZone() + ').\n\nIsi alamat email di sheet Anggota, kolom Email. Anggota tanpa email diwakili oleh ' + pemilikArsip_() + '.');
}

function matikanPengingat() {
  hapusJadwal_('kirimPengingat');
  SpreadsheetApp.getUi().alert('Pengingat email sudah dimatikan.');
}

function buatJadwal_(fungsi) {
  hapusJadwal_(fungsi);
  ScriptApp.newTrigger(fungsi).timeBased().everyDays(1).atHour(JAM_PENGINGAT).inTimezone(Session.getScriptTimeZone()).create();
}

function hapusJadwal_(fungsi) {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === fungsi).forEach(t => ScriptApp.deleteTrigger(t));
}

// Dikirim hanya ke pemilik arsip, dan tidak dicatat sebagai pengingat yang sudah terkirim.
function kirimPercobaan() {
  const alamat = baca_('Anggota').filter(r => r['Nama']).map(r => r['Nama'] + ': ' + (emailSah_(r['Email']) || 'belum diisi, diwakili pemilik arsip'));
  surat_(pemilikArsip_(), 'Percobaan pengingat Arsip Keluarga', 'Email percobaan berhasil', dekat_(), ['Penerima pengingat:'].concat(alamat));
  SpreadsheetApp.getUi().alert('Email percobaan dikirim ke ' + pemilikArsip_() + '. Periksa juga folder Spam.');
}

// Dijalankan otomatis setiap hari oleh Google.
function kirimPengingat() {
  ingatkan_({
    kolom: 'Pengingat Terkirim', penerima: penerima_, wakil: pemilikArsip_(),
    kirim: (email, isi, catatan) => { const judul = isi.length + ' dokumen perlu diperpanjang'; surat_(email, judul, judul, isi, catatan); },
    catatanGagal: email => 'Email ini tidak bisa dikirim ke ' + email + '. Periksa alamatnya di sheet Anggota.',
  });
}

// Mencari dokumen yang waktunya diingatkan, mengirimnya, lalu mencatat yang berhasil di kolom "cara.kolom".
function ingatkan_(cara) {
  const kiriman = {}, selesai = [];
  baca_('Dokumen').filter(r => r['ID'] && r['Nama']).forEach(r => {
    const sisa = sisaHari_(r['Berlaku Sampai']);
    if (sisa === null || sisa < 0) return;
    const tahap = HARI_PENGINGAT.filter(h => h >= sisa).pop();
    if (tahap === undefined) return;
    // Catatan berisi "tanggal|tahap". Bila tanggalnya diperpanjang, hitungannya mulai lagi.
    const [tanggal, terakhir] = r[cara.kolom].split('|');
    if (tanggal === keISO_(r['Berlaku Sampai']) && Number(terakhir) <= tahap) return;
    const tujuan = cara.penerima(r['Pemilik']);
    tujuan.forEach(t => { (kiriman[t] = kiriman[t] || []).push({ dok: r, sisa: sisa }); });
    selesai.push({ id: r['ID'], catatan: keISO_(r['Berlaku Sampai']) + '|' + tahap, tujuan: tujuan });
  });

  const gagal = [];
  Object.keys(kiriman).forEach(t => {
    try {
      cara.kirim(t, kiriman[t], []);
    } catch (err) {
      try { cara.kirim(cara.wakil, kiriman[t], [cara.catatanGagal(t)]); } catch (err2) { gagal.push(t); }
    }
  });

  const terkirim = selesai.filter(s => !s.tujuan.some(t => gagal.indexOf(t) >= 0));
  if (terkirim.length) denganKunci_(() => {
    const baris = baca_('Dokumen'); // dibaca ulang, karena baris bisa bergeser selama pesan dikirim
    terkirim.forEach(s => {
      const r = baris.find(x => x['ID'] === s.id);
      if (r) tulis_('Dokumen', Object.assign({}, r, { [cara.kolom]: s.catatan }), r._baris);
    });
  });
  if (gagal.length) throw new Error('Sebagian pengingat tidak terkirim. Dicoba lagi besok.'); // Google memberi tahu pemilik skrip
}

function penerima_(pemilik) {
  const anggota = baca_('Anggota').filter(r => r['Nama']);
  const dituju = pemilik === 'Keluarga' ? anggota : anggota.filter(r => r['Nama'] === pemilik);
  const email = dituju.map(r => emailSah_(r['Email']) || pemilikArsip_());
  return email.length ? email.filter((e, i) => email.indexOf(e) === i) : [pemilikArsip_()];
}

function emailSah_(e) {
  e = String(e || '').trim().toLowerCase();
  return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(e) ? e : '';
}

function pemilikArsip_() {
  return Session.getEffectiveUser().getEmail().toLowerCase();
}

function keISO_(v) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const m = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/.exec(v || '');
  return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : '';
}

function sisaHari_(v) {
  const iso = keISO_(v);
  if (!iso) return null;
  const hariIni = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return Math.round((Date.parse(iso) - Date.parse(hariIni)) / 864e5);
}

function aman_(t) {
  return String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function daftar_(isi) {
  const bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  return isi.slice().sort((a, b) => a.sisa - b.sisa).map(x => {
    const t = keISO_(x.dok['Berlaku Sampai']).split('-');
    return { nama: x.dok['Nama'] + (x.dok['Pemilik'] ? ' (' + x.dok['Pemilik'] + ')' : ''), sisa: x.sisa ? x.sisa + ' hari lagi' : 'Hari ini', tanggal: Number(t[2]) + ' ' + bulan[t[1] - 1] + ' ' + t[0] };
  });
}

function dekat_() {
  return baca_('Dokumen').filter(r => r['ID'] && r['Nama']).map(r => ({ dok: r, sisa: sisaHari_(r['Berlaku Sampai']) }))
    .filter(x => x.sisa !== null && x.sisa >= 0 && x.sisa <= HARI_PENGINGAT[0]);
}

function surat_(tujuan, subjek, judul, isi, catatan) {
  const daftar = daftar_(isi);
  if (!daftar.length) catatan = ['Tidak ada dokumen yang habis dalam ' + HARI_PENGINGAT[0] + ' hari.'].concat(catatan);
  MailApp.sendEmail({
    to: tujuan, subject: subjek, name: 'Arsip Keluarga',
    body: [judul, ''].concat(daftar.map(d => d.nama + ': ' + d.sisa + ', ' + d.tanggal), '', catatan, '', 'Buka aplikasi: ' + ALAMAT_APLIKASI).join('\n'),
    htmlBody: '<div style="font-family:Arial,sans-serif;color:#12302B;max-width:520px"><h2 style="font-size:20px">' + aman_(judul) + '</h2><table style="width:100%;border-collapse:collapse">'
      + daftar.map(d => '<tr><td style="padding:12px 0;border-bottom:1px solid #D5E0DD"><b>' + aman_(d.nama) + '</b><br><span style="color:#4A625D">Berlaku sampai ' + d.tanggal + '</span></td><td style="padding:12px 0;border-bottom:1px solid #D5E0DD;text-align:right;white-space:nowrap"><b>' + d.sisa + '</b></td></tr>').join('')
      + '</table>' + catatan.map(c => '<p style="margin:12px 0 0">' + aman_(c) + '</p>').join('')
      + '<p style="margin:24px 0"><a href="' + ALAMAT_APLIKASI + '" style="background:#0B6B5B;color:#ffffff;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:bold">Buka aplikasi</a></p></div>',
  });
}

/* ---------- Telegram ---------- */

function pasangBot() {
  const ui = SpreadsheetApp.getUi(), props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SPREADSHEET')) return ui.alert('Jalankan menu "Siapkan" dulu.');
  const jawab = ui.prompt('Pasang bot Telegram', 'Tempel token dari @BotFather. Token ini rahasia, jangan dibagikan.', ui.ButtonSet.OK_CANCEL);
  if (jawab.getSelectedButton() !== ui.Button.OK) return;
  const token = jawab.getResponseText().trim();
  if (!/^\d{5,}:[\w-]{30,}$/.test(token)) return ui.alert('Token tidak dikenali. Bentuknya angka, titik dua, lalu huruf acak yang panjang.');
  const lama = props.getProperty('TG_TOKEN');
  props.setProperty('TG_TOKEN', token);
  let bot;
  try {
    bot = telegram_('getMe', {});
  } catch (err) {
    if (lama) props.setProperty('TG_TOKEN', lama); else props.deleteProperty('TG_TOKEN');
    return ui.alert('Token ditolak Telegram. Salin lagi dari @BotFather.');
  }
  props.setProperty('TG_BOT', bot.username);
  tabel_('Dokumen'); tabel_('Anggota');
  buatJadwal_('kirimTelegram');
  ui.alert('Bot @' + bot.username + ' terpasang.\n\nLanjutkan ke menu Telegram > 2. Tampilkan link anggota.');
}

// Setiap anggota mendapat link sendiri berisi kode acak, jadi orang lain yang menemukan botnya tidak bisa ikut menerima pengingat.
function linkTelegram() {
  const ui = SpreadsheetApp.getUi(), props = PropertiesService.getScriptProperties(), bot = props.getProperty('TG_BOT');
  if (!bot) return ui.alert('Pasang botnya dulu lewat menu Telegram > 1. Pasang bot.');
  const kode = JSON.parse(props.getProperty('TG_KODE') || '{}');
  const anggota = baca_('Anggota').filter(r => r['Nama']);
  anggota.forEach(r => { if (!kode[r['Nama']]) kode[r['Nama']] = Utilities.getUuid().replace(/-/g, ''); });
  props.setProperty('TG_KODE', JSON.stringify(kode));
  const isi = anggota.map(r => '<p style="margin:0 0 14px"><b>' + aman_(r['Nama']) + '</b> ' + (r['Telegram'] ? '(sudah tersambung)' : '(belum tersambung)')
    + '<input readonly onclick="this.select()" style="width:100%;box-sizing:border-box;padding:8px;margin-top:4px" value="https://t.me/' + bot + '?start=' + kode[r['Nama']] + '"></p>').join('');
  ui.showModalDialog(HtmlService.createHtmlOutput('<div style="font:14px Arial,sans-serif"><p>Setiap orang membuka linknya sendiri di HP, lalu menekan <b>Start</b>. Setelah itu jalankan <b>3. Periksa sambungan</b>.</p>'
    + (isi || '<p>Belum ada anggota.</p>') + '</div>').setWidth(480).setHeight(420), 'Link Telegram anggota');
}

function periksaTelegram() {
  const ui = SpreadsheetApp.getUi();
  if (!PropertiesService.getScriptProperties().getProperty('TG_TOKEN')) return ui.alert('Pasang botnya dulu lewat menu Telegram > 1. Pasang bot.');
  const baru = sambungkanTelegram_();
  const status = baca_('Anggota').filter(r => r['Nama']).map(r => r['Nama'] + ': ' + (r['Telegram'] ? 'tersambung' : 'belum tersambung'));
  ui.alert((baru.length ? 'Baru tersambung: ' + baru.join(', ') + '\n\n' : '') + status.join('\n'));
}

// Telegram menyimpan pesan "Start" yang belum dibaca paling lama 24 jam.
function sambungkanTelegram_() {
  const props = PropertiesService.getScriptProperties();
  const kode = JSON.parse(props.getProperty('TG_KODE') || '{}'), masuk = {};
  const kabar = telegram_('getUpdates', { offset: Number(props.getProperty('TG_OFFSET') || 0), allowed_updates: ['message'] });
  kabar.forEach(k => {
    const p = k.message, isi = p && p.chat.type === 'private' && /^\/start (\w+)$/.exec(p.text || '');
    const nama = isi && Object.keys(kode).find(n => kode[n] === isi[1]);
    if (nama) masuk[nama] = String(p.chat.id);
  });
  if (Object.keys(masuk).length) denganKunci_(() => {
    baca_('Anggota').forEach(r => { if (masuk[r['Nama']]) tulis_('Anggota', Object.assign({}, r, { Telegram: masuk[r['Nama']] }), r._baris); });
  });
  if (kabar.length) props.setProperty('TG_OFFSET', String(kabar[kabar.length - 1].update_id + 1));
  Object.keys(masuk).forEach(n => {
    delete kode[n]; // satu kode hanya untuk satu kali sambung
    try { pesan_(masuk[n], 'Halo ' + n + ', Telegram ini sudah tersambung ke Arsip Keluarga.', [], []); } catch (err) { /* sambungannya tetap tersimpan */ }
  });
  props.setProperty('TG_KODE', JSON.stringify(kode));
  return Object.keys(masuk);
}

function percobaanTelegram() {
  const ui = SpreadsheetApp.getUi(), tersambung = baca_('Anggota').filter(r => r['Telegram']);
  if (!tersambung.length) return ui.alert('Belum ada anggota yang tersambung ke Telegram.');
  pesan_(tersambung[0]['Telegram'], 'Pesan percobaan berhasil', dekat_(), []);
  ui.alert('Pesan percobaan dikirim ke Telegram ' + tersambung[0]['Nama'] + '.');
}

function matikanTelegram() {
  hapusJadwal_('kirimTelegram');
  SpreadsheetApp.getUi().alert('Pengingat Telegram sudah dimatikan. Untuk menyalakannya lagi, jalankan 1. Pasang bot.');
}

// Dijalankan otomatis setiap hari oleh Google.
function kirimTelegram() {
  sambungkanTelegram_();
  const wakil = baca_('Anggota').filter(r => r['Telegram']).map(r => r['Telegram'])[0];
  if (!wakil) return;
  ingatkan_({
    kolom: 'Telegram Terkirim', penerima: penerimaTelegram_, wakil: wakil,
    kirim: (id, isi, catatan) => pesan_(id, isi.length + ' dokumen perlu diperpanjang', isi, catatan),
    catatanGagal: id => 'Pesan ini tidak bisa dikirim ke ' + baca_('Anggota').filter(r => r['Telegram'] === id).map(r => r['Nama']).join(', ') + '. Mungkin botnya diblokir.',
  });
}

// Anggota yang belum tersambung diwakili oleh anggota tersambung yang paling atas di sheet Anggota.
function penerimaTelegram_(pemilik) {
  const anggota = baca_('Anggota').filter(r => r['Nama']), wakil = anggota.filter(r => r['Telegram'])[0]['Telegram'];
  const id = (pemilik === 'Keluarga' ? anggota : anggota.filter(r => r['Nama'] === pemilik)).map(r => r['Telegram'] || wakil);
  return id.length ? id.filter((x, i) => id.indexOf(x) === i) : [wakil];
}

function pesan_(id, judul, isi, catatan) {
  const baris = daftar_(isi).map(d => '• <b>' + aman_(d.nama) + '</b>\n   ' + d.sisa + ', ' + d.tanggal);
  const bagian = ['<b>' + aman_(judul) + '</b>'];
  // Batas Telegram 4096 huruf per pesan.
  if (baris.length) bagian.push(baris.slice(0, 25).join('\n') + (baris.length > 25 ? '\n…dan ' + (baris.length - 25) + ' lainnya di aplikasi' : ''));
  telegram_('sendMessage', {
    chat_id: id, parse_mode: 'HTML', text: bagian.concat(catatan.map(aman_)).join('\n\n'),
    reply_markup: { inline_keyboard: [[{ text: 'Buka aplikasi', url: ALAMAT_APLIKASI }]] },
  });
}

function telegram_(perintah, data) {
  let j;
  try {
    const res = UrlFetchApp.fetch('https://api.telegram.org/bot' + PropertiesService.getScriptProperties().getProperty('TG_TOKEN') + '/' + perintah,
      { method: 'post', contentType: 'application/json', payload: JSON.stringify(data), muteHttpExceptions: true });
    j = JSON.parse(res.getContentText());
  } catch (err) {
    throw new Error('Telegram tidak bisa dihubungi.'); // pesan aslinya bisa memuat token, jadi tidak diteruskan
  }
  if (!j.ok) throw new Error('Telegram menolak: ' + j.description);
  return j.result;
}

/* ---------- Google Kalender ---------- */

function aktifkanKalender() {
  const ui = SpreadsheetApp.getUi();
  if (!PropertiesService.getScriptProperties().getProperty('SPREADSHEET')) return ui.alert('Jalankan menu "Siapkan" dulu.');
  const hasil = sinkronKalender();
  buatJadwal_('sinkronKalender');
  ui.alert('Google Kalender aktif.\n\nKalender "' + NAMA_KALENDER + '" berisi ' + hasil.jumlah + ' acara dan diperbarui setiap hari sekitar pukul ' + JAM_PENGINGAT + '.00.\n\nBagikan kalendernya ke anggota keluarga lewat calendar.google.com.');
}

function perbaruiKalender() {
  const ui = SpreadsheetApp.getUi();
  if (!PropertiesService.getScriptProperties().getProperty('KALENDER')) return ui.alert('Klik "Aktifkan Google Kalender" dulu.');
  const h = sinkronKalender();
  ui.alert('Kalender sudah sesuai dengan arsip.\n\nAcara baru: ' + h.baru + '\nDiubah: ' + h.ubah + '\nDihapus: ' + h.hapus);
}

function matikanKalender() {
  hapusJadwal_('sinkronKalender');
  SpreadsheetApp.getUi().alert('Kalender tidak lagi diperbarui. Acara yang sudah ada tidak dihapus. Untuk membuangnya, hapus kalender "' + NAMA_KALENDER + '" di calendar.google.com.');
}

// Menyamakan kalender dengan arsip. Dijalankan otomatis setiap hari oleh Google.
// Setiap acara diberi tanda ID dokumen, jadi acara yang sama diubah, bukan dibuat dua kali.
function sinkronKalender() {
  const kunci = LockService.getUserLock();
  if (!kunci.tryLock(30000)) throw new Error('Kalender sedang diperbarui. Coba lagi sebentar.');
  try {
    const kalender = kalender_(), seharusnya = acaraSeharusnya_(), hasil = { baru: 0, ubah: 0, hapus: 0, jumlah: 0 };
    const hariKe = d => Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    const ada = {};
    kalender.getEvents(new Date(2000, 0, 1), new Date(2100, 0, 1)).forEach(a => {
      const tanda = a.getTag('arsip');
      if (!tanda) return; // acara buatan orang, jangan disentuh
      if (!seharusnya[tanda] || ada[tanda]) { a.deleteEvent(); hasil.hapus++; jeda_(); return; }
      ada[tanda] = true; hasil.jumlah++;
      const s = seharusnya[tanda], pindah = !a.isAllDayEvent() || hariKe(a.getAllDayStartDate()) !== s.tanggal;
      if (pindah) a.setAllDayDate(tanggal_(s.tanggal));
      if (a.getTitle() !== s.judul) a.setTitle(s.judul); else if (!pindah) return;
      hasil.ubah++; jeda_();
    });
    Object.keys(seharusnya).forEach(tanda => {
      const s = seharusnya[tanda];
      if (ada[tanda] || s.lewat) return;
      const a = kalender.createAllDayEvent(s.judul, tanggal_(s.tanggal), { description: 'Dibuat otomatis oleh Arsip Keluarga. Ubah tanggalnya lewat aplikasi: ' + ALAMAT_APLIKASI });
      a.setTag('arsip', tanda);
      a.removeAllReminders();
      s.notifikasi.forEach(menit => a.addPopupReminder(menit));
      hasil.baru++; hasil.jumlah++; jeda_();
    });
    return hasil;
  } finally {
    kunci.releaseLock();
  }
}

function acaraSeharusnya_() {
  // Kategori yang hanya untuk pemiliknya tidak dimasukkan, karena kalender dibagikan ke keluarga.
  const pribadi = baca_('Kategori').filter(k => k['Tampil Untuk'].trim().toLowerCase() === 'pemilik').map(k => k['Nama']);
  const acara = {};
  baca_('Dokumen').filter(r => r['ID'] && r['Nama'] && pribadi.indexOf(r['Kategori']) < 0).forEach(r => {
    const sisa = sisaHari_(r['Berlaku Sampai']), habis = keISO_(r['Berlaku Sampai']);
    if (sisa === null || isNaN(sisa) || habis < '2000-03-01' || habis > '2099-12-31') return;
    if (new Date(habis).toISOString().slice(0, 10) !== habis) return; // tanggal yang tidak ada, misalnya 31 Februari
    const nama = r['Nama'] + (r['Pemilik'] ? ' (' + r['Pemilik'] + ')' : '');
    const mulai = new Date(Date.parse(habis) - HARI_MULAI_URUS * 864e5).toISOString().slice(0, 10);
    // Notifikasi dihitung dalam menit sebelum tengah malam: pukul 09.00, sehari dan seminggu sebelumnya.
    acara[r['ID'] + '|habis'] = { judul: nama + ' habis hari ini', tanggal: habis, lewat: sisa < 0, notifikasi: [900, 9540] };
    acara[r['ID'] + '|urus'] = { judul: 'Mulai urus ' + nama, tanggal: mulai, lewat: sisa < HARI_MULAI_URUS, notifikasi: [900] };
  });
  return acara;
}

function kalender_() {
  const props = PropertiesService.getScriptProperties(), id = props.getProperty('KALENDER');
  const lama = id && CalendarApp.getCalendarById(id);
  if (lama) return lama;
  const baru = CalendarApp.createCalendar(NAMA_KALENDER, { timeZone: Session.getScriptTimeZone(), summary: 'Masa berlaku dokumen keluarga' });
  props.setProperty('KALENDER', baru.getId());
  return baru;
}

function tanggal_(iso) {
  const t = iso.split('-');
  return new Date(Number(t[0]), t[1] - 1, Number(t[2]));
}

function jeda_() { Utilities.sleep(150); } // Google membatasi perubahan kalender yang terlalu cepat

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
    const aksi = { muat: muat_, simpan: simpan_, hapus: hapus_, file: file_, tambahAnggota: tambahAnggota_, avatar: avatar_, hapusVersi: hapusVersi_, cuplikan: cuplikan_ };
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
    riwayat: baca_('Riwayat').filter(r => r['ID'] && r['ID Dokumen']).map(versiUntukAplikasi_),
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
    const idVersi = /^[\w-]{8,64}$/.test(data.idVersi || '') ? data.idVersi : Utilities.getUuid();
    // Permintaan yang sama datang dua kali, misalnya karena koneksi putus sebelum jawabannya sampai.
    const sudah = lama && baca_('Riwayat').find(r => r['ID'] === idVersi);
    if (sudah) return Object.assign(untukAplikasi_(lama), { riwayatBaru: versiUntukAplikasi_(sudah) });
    const sekarang = new Date().toISOString();
    const baris = Object.assign({}, lama || { ID: id, Dibuat: sekarang }, isian, { Diubah: sekarang });
    let fileBaru = null;
    if (blob || asal) {
      fileBaru = blob ? folder_().createFile(blob) : salin_(asal, namaFile);
      baris['Nama File'] = fileBaru.getName();
      baris['Link File'] = fileBaru.getUrl();
      baris['ID File'] = fileBaru.getId();
    }
    // File lama disimpan sebagai versi sebelumnya, kecuali aplikasi meminta sebaliknya (data.riwayat === false).
    const simpanLama = lama && (lama['ID File'] ? fileBaru && data.riwayat !== false : data.versiBaru === true);
    let versi = null;
    try {
      if (simpanLama) {
        versi = { 'ID': idVersi, 'ID Dokumen': id, 'Tanggal Terbit': lama['Tanggal Terbit'], 'Berlaku Sampai': lama['Berlaku Sampai'],
          'Nama File': lama['Nama File'], 'Link File': lama['Link File'], 'ID File': lama['ID File'], 'Disimpan': sekarang };
        tulis_('Riwayat', versi);
      }
      tulis_('Dokumen', baris, lama && lama._baris);
    } catch (err) {
      if (fileBaru) fileBaru.setTrashed(true);
      const batal = versi && baca_('Riwayat').find(r => r['ID'] === idVersi);
      if (batal) tabel_('Riwayat').deleteRow(batal._baris);
      throw err;
    }
    if (fileBaru && lama && !versi) buangFile_(lama['ID File']);
    return Object.assign(untukAplikasi_(baris), { riwayatBaru: versi && versiUntukAplikasi_(versi) });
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
    // Dari bawah ke atas, supaya nomor baris yang belum dihapus tidak bergeser.
    baca_('Riwayat').filter(r => r['ID Dokumen'] === data.id).reverse().forEach(r => {
      tabel_('Riwayat').deleteRow(r._baris);
      buangFile_(r['ID File']);
    });
    return true;
  });
}

function hapusVersi_(data) {
  return denganKunci_(() => {
    const versi = baca_('Riwayat').find(r => r['ID'] === data.id);
    if (!versi) return true;
    tabel_('Riwayat').deleteRow(versi._baris);
    buangFile_(versi['ID File']);
    return true;
  });
}

function file_(data) {
  const dok = baca_(data.versi ? 'Riwayat' : 'Dokumen').find(r => r['ID'] === (data.versi || data.id));
  if (!dok || !dok['ID File']) throw new Error('Dokumen ini tidak punya file.');
  const blob = DriveApp.getFileById(dok['ID File']).getBlob();
  return { nama: dok['Nama File'], jenis: blob.getContentType(), isi: Utilities.base64Encode(blob.getBytes()) };
}

// Gambar kecil dokumen, dibuat oleh Google Drive. Isinya kosong bila Drive belum atau tidak bisa membuatnya.
function cuplikan_(data) {
  const id = (Array.isArray(data.id) ? data.id : []).slice(0, 10).map(String);
  return baca_('Dokumen').filter(r => r['ID File'] && id.indexOf(r['ID']) >= 0).map(r => {
    const d = { id: r['ID'], cap: r['ID File'].slice(-12), isi: '' };
    try {
      const gambar = DriveApp.getFileById(r['ID File']).getThumbnail();
      if (gambar) { d.jenis = gambar.getContentType(); d.isi = Utilities.base64Encode(gambar.getBytes()); }
    } catch (err) { /* aplikasi menampilkan ikon */ }
    return d;
  });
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
  // "cap" berubah bila filenya diganti, jadi aplikasi tahu salinan di perangkat sudah usang.
  const d = { id: r['ID'], adaFile: !!r['ID File'], namaFile: r['Nama File'] || '', cap: (r['ID File'] || '').slice(-12) };
  KOLOM_ISIAN.forEach(k => { d[k] = r[k] || ''; });
  return d;
}

function versiUntukAplikasi_(r) {
  return { id: r['ID'], dok: r['ID Dokumen'], terbit: r['Tanggal Terbit'] || '', berlaku: r['Berlaku Sampai'] || '', disimpan: r['Disimpan'],
    adaFile: !!r['ID File'], namaFile: r['Nama File'] || '', cap: (r['ID File'] || '').slice(-12) };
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
