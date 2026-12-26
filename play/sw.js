// Tiene il gioco sul telefono: dopo la prima volta parte subito e anche senza rete.
// I file pesanti stanno in cartelle col nome della versione (v-…), quindi non cambiano mai: prima la copia salvata.
// Il resto si chiede sempre alla rete, così un aggiornamento arriva da solo.
const PAGINA = 'mv-pagina', nome = (url) => (url.match(/\/(v-[0-9a-f]+)\//) || [])[1];
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('message', (e) => e.waitUntil((async () => {
  const { versione, file } = e.data;
  const c = await caches.open('mv-' + versione);
  for (const f of file) if (!await c.match(f)) await c.add(f);
  await (await caches.open(PAGINA)).addAll(['./', 'gioco.js', '../img/logo.svg', '../img/nuoto.webp', '../img/amb_surface-m.webp']);
  for (const k of await caches.keys()) if (k.startsWith('mv-') && k !== PAGINA && k !== 'mv-' + versione) await caches.delete(k);
})()));
self.addEventListener('fetch', (e) => {
  const url = e.request.url, v = nome(url);
  if (e.request.method !== 'GET' || !url.startsWith(self.location.origin)) return;
  e.respondWith(v ? caches.open('mv-' + v).then((c) => c.match(url)).then((r) => r || fetch(e.request))
    : fetch(e.request).catch(async () => await caches.match(e.request, { ignoreSearch: true }) || Response.error()));
});
