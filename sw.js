// Menyimpan kerangka aplikasi supaya bisa dibuka seperti aplikasi biasa, juga saat internet lambat atau putus.
// Dokumen dan data keluarga TIDAK disimpan di sini. Naikkan angkanya bila isi folder pdfjs berubah.
const KERANGKA = 'arsip-kerangka-1', HURUF = 'arsip-huruf-1';
const ISI = ['./', './manifest.webmanifest', './gambar/ikon-192.png', './pdfjs/pdf.min.mjs', './pdfjs/pdf.worker.min.mjs'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(KERANGKA).then(c => c.addAll(ISI.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    // Hanya cache milik aplikasi ini, karena alamat github.io dipakai bersama proyek lain.
    for (const k of await caches.keys()) if (k.startsWith('arsip-') && k !== KERANGKA && k !== HURUF) await caches.delete(k);
    await self.clients.claim();
  })());
});

// Halaman: versi terbaru dari internet dulu. Bila lebih dari 3 detik atau putus, pakai yang tersimpan.
async function halaman(e) {
  const c = await caches.open(KERANGKA);
  const baru = fetch(e.request.url.split('?')[0], { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put('./', r.clone()); return r; });
  e.waitUntil(baru.catch(() => {}));
  const lama = await c.match('./');
  if (!lama) return baru;
  const cepat = await Promise.race([baru.catch(() => null), new Promise(ok => setTimeout(ok, 3000, null))]);
  return cepat && cepat.ok ? cepat : lama;
}
async function simpanan(req, nama) {
  const c = await caches.open(nama), ada = await c.match(req);
  if (ada) return ada;
  const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r;
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), akar = new URL('./', self.location).pathname;
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') { if (u.pathname === akar || u.pathname === akar + 'index.html') e.respondWith(halaman(e)); return; }
  if (u.origin === self.location.origin && u.pathname.startsWith(akar) && /\/(pdfjs|gambar)\/|\.webmanifest$/.test(u.pathname)) e.respondWith(simpanan(e.request, KERANGKA));
  else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(simpanan(e.request, HURUF));
});
