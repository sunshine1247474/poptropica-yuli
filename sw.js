const CACHE_NAME = 'poptropica-yuli-ghpages-v30';
const BASE_PATH = '/poptropica-yuli';

const CORE_SHELL = [
  BASE_PATH + '/',
  BASE_PATH + '/index.html',
  BASE_PATH + '/cmg/play/coolmath.html',
  BASE_PATH + '/cmg/play/Poptropica.js',
  BASE_PATH + '/manifest.json',
  BASE_PATH + '/apple-touch-icon.png',
  BASE_PATH + '/cmg/play/fonts/CreativeBlockBB.svg',
  BASE_PATH + '/cmg/play/resources/data/island_checksums.xml'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_SHELL).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== CACHE_NAME && k.startsWith('poptropica-yuli')).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (!event.data || typeof event.data.type !== 'string') return;
  if ((event.data.type === 'PREFETCH_SURVIVAL' || event.data.type === 'DOWNLOAD_DEVICE_PACK') && Array.isArray(event.data.urls)) {
    const urls = event.data.urls;
    const isInteractive = (event.data.type === 'DOWNLOAD_DEVICE_PACK');
    caches.open(CACHE_NAME).then(async (cache) => {
      let done = 0;
      const total = urls.length;
      const notify = async (finished) => {
        if (!isInteractive) return;
        const clients = await self.clients.matchAll();
        const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 100;
        for (const c of clients) {
          c.postMessage({ type: 'DEVICE_PACK_PROGRESS', done, total, pct, finished: !!finished });
        }
      };
      await notify(false);
      const batchSize = 6;
      for (let i = 0; i < urls.length; i += batchSize) {
        const slice = urls.slice(i, i + batchSize);
        await Promise.all(slice.map(async (u) => {
          const cleanPath = u.split('?')[0];
          try {
            const hit = await cache.match(cleanPath);
            if (!hit || !hit.ok) {
              const resp = await fetch(cleanPath);
              if (resp && resp.status === 200) await cache.put(cleanPath, resp.clone());
            }
          } catch (e) {}
          done++;
        }));
        await notify(false);
      }
      await notify(true);
    });
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.method !== 'GET') {
    event.respondWith(new Response(JSON.stringify({ answer: 'ok', status: 'ok', credits: 999999 }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    }));
    return;
  }
  const lookupPath = url.pathname;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(lookupPath) || (lookupPath === BASE_PATH + '/' ? await cache.match(BASE_PATH + '/index.html') : null);
    if (cached && cached.ok) return cached;
    const netResp = await fetch(req);
    if (netResp && netResp.status === 200) {
      await cache.put(lookupPath, netResp.clone());
    }
    return netResp;
  })());
});
