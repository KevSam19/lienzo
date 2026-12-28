// Lienzo works offline: this caches the app on the first visit, and then
// every font in the background, so any design opens offline later.
const CACHE = 'lienzo-0.8.1';
const FONT_CACHE = 'lienzo-fonts'; // kept across versions: font files do not change
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
const FONTS = ["./fonts/abril-fatface-400.woff2","./fonts/alfa-slab-one-400.woff2","./fonts/allura-400.woff2","./fonts/amatic-sc-400.woff2","./fonts/amatic-sc-700.woff2","./fonts/anton-400.woff2","./fonts/archivo-400.woff2","./fonts/archivo-700.woff2","./fonts/archivo-black-400.woff2","./fonts/arvo-400.woff2","./fonts/arvo-700.woff2","./fonts/baloo-2-400.woff2","./fonts/baloo-2-700.woff2","./fonts/bangers-400.woff2","./fonts/barlow-400.woff2","./fonts/barlow-700.woff2","./fonts/barlow-condensed-400.woff2","./fonts/barlow-condensed-700.woff2","./fonts/bebas-neue-400.woff2","./fonts/bitter-400.woff2","./fonts/bitter-700.woff2","./fonts/bungee-400.woff2","./fonts/caveat-400.woff2","./fonts/caveat-700.woff2","./fonts/chewy-400.woff2","./fonts/cinzel-400.woff2","./fonts/cinzel-700.woff2","./fonts/comfortaa-400.woff2","./fonts/comfortaa-700.woff2","./fonts/cormorant-garamond-400.woff2","./fonts/cormorant-garamond-700.woff2","./fonts/crimson-pro-400.woff2","./fonts/crimson-pro-700.woff2","./fonts/dancing-script-400.woff2","./fonts/dancing-script-700.woff2","./fonts/dm-sans-400.woff2","./fonts/dm-sans-700.woff2","./fonts/dm-serif-display-400.woff2","./fonts/eb-garamond-400.woff2","./fonts/eb-garamond-700.woff2","./fonts/fjalla-one-400.woff2","./fonts/fredoka-400.woff2","./fonts/fredoka-700.woff2","./fonts/gloria-hallelujah-400.woff2","./fonts/great-vibes-400.woff2","./fonts/hind-400.woff2","./fonts/hind-700.woff2","./fonts/hind-devanagari-400.woff2","./fonts/hind-devanagari-700.woff2","./fonts/ibm-plex-sans-400.woff2","./fonts/ibm-plex-sans-700.woff2","./fonts/ibm-plex-serif-400.woff2","./fonts/ibm-plex-serif-700.woff2","./fonts/indie-flower-400.woff2","./fonts/inter-400.woff2","./fonts/inter-700.woff2","./fonts/jetbrains-mono-400.woff2","./fonts/jetbrains-mono-700.woff2","./fonts/josefin-sans-400.woff2","./fonts/josefin-sans-700.woff2","./fonts/kalam-400.woff2","./fonts/kalam-700.woff2","./fonts/karla-400.woff2","./fonts/karla-700.woff2","./fonts/lato-400.woff2","./fonts/lato-700.woff2","./fonts/lexend-400.woff2","./fonts/lexend-700.woff2","./fonts/libre-baskerville-400.woff2","./fonts/libre-baskerville-700.woff2","./fonts/lobster-400.woff2","./fonts/lora-400.woff2","./fonts/lora-700.woff2","./fonts/luckiest-guy-400.woff2","./fonts/manrope-400.woff2","./fonts/manrope-700.woff2","./fonts/marcellus-400.woff2","./fonts/merriweather-400.woff2","./fonts/merriweather-700.woff2","./fonts/monoton-400.woff2","./fonts/montserrat-400.woff2","./fonts/montserrat-700.woff2","./fonts/mukta-400.woff2","./fonts/mukta-700.woff2","./fonts/mukta-devanagari-400.woff2","./fonts/mukta-devanagari-700.woff2","./fonts/mulish-400.woff2","./fonts/mulish-700.woff2","./fonts/noto-serif-400.woff2","./fonts/noto-serif-700.woff2","./fonts/nunito-400.woff2","./fonts/nunito-700.woff2","./fonts/open-sans-400.woff2","./fonts/open-sans-700.woff2","./fonts/orbitron-400.woff2","./fonts/orbitron-700.woff2","./fonts/oswald-400.woff2","./fonts/oswald-700.woff2","./fonts/outfit-400.woff2","./fonts/outfit-700.woff2","./fonts/pacifico-400.woff2","./fonts/parisienne-400.woff2","./fonts/passion-one-400.woff2","./fonts/passion-one-700.woff2","./fonts/patrick-hand-400.woff2","./fonts/permanent-marker-400.woff2","./fonts/pinyon-script-400.woff2","./fonts/playfair-display-400.woff2","./fonts/playfair-display-700.woff2","./fonts/plus-jakarta-sans-400.woff2","./fonts/plus-jakarta-sans-700.woff2","./fonts/poppins-400.woff2","./fonts/poppins-700.woff2","./fonts/prata-400.woff2","./fonts/press-start-2p-400.woff2","./fonts/quicksand-400.woff2","./fonts/quicksand-700.woff2","./fonts/raleway-400.woff2","./fonts/raleway-700.woff2","./fonts/righteous-400.woff2","./fonts/roboto-400.woff2","./fonts/roboto-700.woff2","./fonts/roboto-slab-400.woff2","./fonts/roboto-slab-700.woff2","./fonts/rock-salt-400.woff2","./fonts/rubik-400.woff2","./fonts/rubik-700.woff2","./fonts/russo-one-400.woff2","./fonts/sacramento-400.woff2","./fonts/satisfy-400.woff2","./fonts/shadows-into-light-400.woff2","./fonts/shrikhand-400.woff2","./fonts/sora-400.woff2","./fonts/sora-700.woff2","./fonts/source-serif-4-400.woff2","./fonts/source-serif-4-700.woff2","./fonts/space-grotesk-400.woff2","./fonts/space-grotesk-700.woff2","./fonts/space-mono-400.woff2","./fonts/space-mono-700.woff2","./fonts/syne-400.woff2","./fonts/syne-700.woff2","./fonts/teko-400.woff2","./fonts/teko-700.woff2","./fonts/titan-one-400.woff2","./fonts/ultra-400.woff2","./fonts/vt323-400.woff2","./fonts/work-sans-400.woff2","./fonts/work-sans-700.woff2","./fonts/yeseva-one-400.woff2","./fonts/zilla-slab-400.woff2","./fonts/zilla-slab-700.woff2"];
const isFont = (url) => /\/fonts\/[^/]+\.woff2$/.test(new URL(url).pathname);
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== FONT_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
    const copy = res.clone();
    if (res.ok) caches.open(isFont(e.request.url) ? FONT_CACHE : CACHE).then((c) => c.put(e.request, copy));
    return res;
  }).catch(() => (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
// The page asks for fonts one batch at a time (each message is its own short
// job, so a slow connection cannot outlive the worker) and hears how many are left.
self.addEventListener('message', (e) => {
  if (e.data !== 'cache-fonts') return;
  e.waitUntil((async () => {
    const c = await caches.open(FONT_CACHE);
    const have = new Set((await c.keys()).map((r) => new URL(r.url).pathname));
    const missing = FONTS.filter((f) => !have.has(new URL(f, self.location.href).pathname));
    const batch = missing.slice(0, 12);
    const done = await Promise.all(batch.map((f) => c.add(f).then(() => 1, () => 0)));
    e.source?.postMessage({ type: 'fonts', cached: done.reduce((a, b) => a + b, 0), left: missing.length - batch.length });
  })());
});
