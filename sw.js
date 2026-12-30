// Recibe los recordatorios aunque la web esté cerrada. No guarda copias de nada.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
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
