const CACHE = 'pocketvault-offline-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('message', event => {
  if (event.data?.type !== 'CACHE_APP' || !Array.isArray(event.data.urls)) return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(event.data.urls.map(async url => {
      try {
        const parsed = new URL(url, self.location.origin);
        if (parsed.origin !== self.location.origin || parsed.pathname.includes('/@vite')) return;
        const response = await fetch(parsed.href);
        if (response.ok) await cache.put(parsed.href, response);
      } catch { /* An uncached optional asset must not block offline setup. */ }
    }));
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.includes('/@vite') || url.pathname.startsWith('/api/')) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(event.request, response.clone());
      return response;
    } catch {
      const saved = await cache.match(event.request);
      if (saved) return saved;
      if (event.request.mode === 'navigate') {
        const shell = await cache.match(new URL('/', self.location.origin).href);
        if (shell) return shell;
      }
      return Response.error();
    }
  })());
});