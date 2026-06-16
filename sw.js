// sw.js — Service Worker לטיול הולנד 2026
// גרסה: שינוי המספר כאן יגרום לעדכון האפליקציה אצל כולם
const CACHE_NAME = 'holland-trip-v1';

// כל הקבצים שיישמרו אופליין
const CACHE_FILES = [
  './',
  './index.html',
];

// התקנה — שמירת קבצים במטמון
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(CACHE_FILES);
    })
  );
  self.skipWaiting();
});

// הפעלה — מחיקת מטמון ישן
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// בקשות רשת — קודם מהרשת, אם נכשל — מהמטמון
self.addEventListener('fetch', event => {
  // לא לחסום בקשות ל-Google / Apps Script
  if (event.request.url.includes('google') || 
      event.request.url.includes('script.google') ||
      event.request.url.includes('googleapis')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then(response => {
        // שמור עדכון במטמון
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      })
      .catch(() => {
        // אין אינטרנט — השתמש במטמון
        return caches.match(event.request).then(cached => {
          if (cached) return cached;
          // fallback לדף הראשי
          return caches.match('./index.html');
        });
      })
  );
});
