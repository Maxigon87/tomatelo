/* eslint-disable no-undef */
importScripts('https://www.gstatic.com/firebasejs/11.0.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.0.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyAR51t2JUZCO_xhy2hxWtCpKZARFWrNnDI',
  authDomain: 'tomatelo.firebaseapp.com',
  projectId: 'tomatelo',
  storageBucket: 'tomatelo.firebasestorage.app',
  messagingSenderId: '694721152780',
  appId: '1:694721152780:web:517575c5c2ae1488f36b29',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  // Si el payload ya trae `notification`, el SDK de FCM la muestra automáticamente con `webpush.notification`.
  if (payload?.notification) return undefined;
  const title = payload?.data?.title || 'Axo Hidratación';
  const body = payload?.data?.body || '¡Hora de tomar un vaso de agua! 💧';
  const url = payload?.data?.url || '/';

  return self.registration.showNotification(title, {
    body,
    icon: '/icons/Icon-192.png',
    badge: '/icons/Icon-192.png',
    tag: 'axo-hydration-reminder',
    renotify: true,
    data: { url },
  });
});

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
      return undefined;
    })
  );
});
