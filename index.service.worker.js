// Fishero's web build: always the newest version. Replaces the service worker Godot's Web export writes
// (.github/workflows/web.yml copies it over index.service.worker.js), which kept a copy of the game on the phone and
// went on serving it after a new build was published. This one keeps nothing: when it takes over it deletes every
// cache the old one made and reloads the open game once, and from then on every file is fetched from the network,
// asking the server whether it changed (cheap when it didn't). The page still installs to the home screen.
self.addEventListener('install', (event) => {
	self.skipWaiting();
});

self.addEventListener('activate', (event) => {
	event.waitUntil((async () => {
		const names = await caches.keys();
		const had = names.length > 0;
		await Promise.all(names.map((n) => caches.delete(n)));
		await self.clients.claim();
		if (had) {   // an old copy was cached: reload the open game so it runs the new build
			const open = await self.clients.matchAll({ type: 'window' });
			for (const c of open) {
				c.navigate(c.url);
			}
		}
	})());
});

self.addEventListener('fetch', (event) => {
	const req = event.request;
	if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) {
		return;
	}
	event.respondWith(fetch(req, { cache: 'no-cache' }).catch(() => fetch(req)));
});
