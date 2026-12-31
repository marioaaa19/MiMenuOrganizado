// Recibe los recordatorios aunque la web esté cerrada y guarda los archivos de la app para abrirla sin cobertura.
// Aquí solo hay archivos públicos de la web. Tu menú se guarda aparte, en el propio móvil.
const CAJA = 'mi-menu-450', RAIZ = self.registration.scope;
async function llenar() {
  const r = await fetch(RAIZ, {cache: 'no-cache'});
  if (!r.ok) return;
  const html = await r.clone().text(), caja = await caches.open(CAJA);
  await caja.put(RAIZ, r);
  const l = [...html.matchAll(/(?:src|href)="([^":]+\.(?:js|css|png|webmanifest)(?:\?[^"]*)?)"/g)].map(x => new URL(x[1], RAIZ).href);
  await Promise.all([...new Set(l)].map(async u => { try { const x = await fetch(u, {cache: 'no-cache'}); if (x.ok) await caja.put(u, x); } catch { /* se guarda al usarlo */ } }));
}
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(llenar().catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('mi-menu-') && k !== CAJA) await caches.delete(k);
  await self.clients.claim();
})()));
// Primero internet. Si no hay o tarda más de 4 segundos, lo guardado
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), ruta = u.href.split(/[?#]/)[0], archivo = ruta.slice(RAIZ.length);
  if (e.request.method !== 'GET' || !ruta.startsWith(RAIZ) || archivo.includes('/')) return;
  const portada = archivo === '' || archivo === 'index.html';
  if (!portada && !/\.(js|css|webmanifest)$/.test(archivo) && archivo !== 'logo.png') return; // la página de venta y los carteles no se guardan
  const clave = portada ? RAIZ : u.href;
  const red = fetch(e.request).then(async r => { if (r.ok) { const copia = r.clone(); await caches.open(CAJA).then(c => c.put(clave, copia)).catch(() => {}); } return r; });
  e.waitUntil(red.catch(() => {}));
  e.respondWith((async () => {
    const caja = await caches.open(CAJA), hay = await caja.match(clave) || await caja.match(clave, {ignoreSearch: true});
    if (!hay) return red;
    return Promise.race([red.then(r => r.ok ? r : hay).catch(() => hay), new Promise(ok => setTimeout(() => ok(hay), 4000))]);
  })());
});
self.addEventListener('push', e => {
  let m = {};
  try { m = e.data.json(); } catch { /* aviso sin texto */ }
  e.waitUntil(self.registration.showNotification(m.titulo || 'Mi Menú Organizado', {body: m.texto || 'Tienes un recordatorio.', icon: 'logo.png', tag: m.ir || 'aviso', data: {ir: m.ir || 'menu'}}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const ir = e.notification.data?.ir || 'menu';
  e.waitUntil((async () => {
    const abiertas = (await self.clients.matchAll({type: 'window', includeUncontrolled: true})).filter(c => c.url.startsWith(self.registration.scope) && !/\/(info|cartel)(\.html)?([?#]|$)/.test(c.url)); // la página de venta y el cartel no son la app
    if (!abiertas.length) return self.clients.openWindow('./?ir=' + encodeURIComponent(ir));
    try { await abiertas[0].focus(); } catch { /* algunos móviles no dejan */ }
    abiertas[0].postMessage({ir});
  })());
});
