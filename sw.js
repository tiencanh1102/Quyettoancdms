const CACHE_PREFIX = 'qtdt-cache-';
const APP_VERSION = '3.0.0';
const CACHE_NAME = `${CACHE_PREFIX}${APP_VERSION}`;

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/icon.svg',
  './css/styles.css?v=3.0.0',
  './js/config.js?v=3.0.0',
  './js/utils.js?v=3.0.0',
  './js/db.js?v=3.0.0',
  './js/sync.js?v=3.0.0',
  './js/templates.js?v=3.0.0',
  './js/exporter.js?v=3.0.0',
  './js/schedule.js?v=3.0.0',
  './js/app.js?v=3.0.0'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CLEAR_ALL_CACHES') {
    event.waitUntil(
      caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
    );
  }
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Tuyệt đối không cache API, version.json, Apps Script hay R2
  if (
    event.request.method !== 'GET' ||
    url.pathname.includes('/api/') ||
    url.pathname.endsWith('version.json') ||
    url.hostname.includes('script.google.com') ||
    url.hostname.includes('r2.cloudflarestorage.com')
  ) {
    return;
  }

  // Network-first với no-cache cho HTML/CSS/JS để luôn lấy bản mới nhất ngay khi có mạng
  const isCodeAsset =
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css');

  event.respondWith(
    fetch(isCodeAsset ? new Request(event.request, { cache: 'no-cache' }) : event.request)
      .then((response) => {
        if (response && response.status === 200 && url.origin === self.location.origin) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
