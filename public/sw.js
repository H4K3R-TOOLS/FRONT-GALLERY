/* Spynox Admin Service Worker — Web Push & Standalone PWA Notifications */

self.addEventListener('install', (event) => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
    let payload = {
        title: 'Spynox Admin Alert',
        body: 'New reseller activity received.',
        url: '/adminh4k3r009',
        tag: 'spynox-admin',
    };

    try {
        if (event.data) {
            const parsed = event.data.json();
            payload = { ...payload, ...parsed };
        }
    } catch {
        if (event.data) {
            payload.body = event.data.text();
        }
    }

    const options = {
        body: payload.body,
        icon: '/spynox-logo.png',
        badge: '/spynox-logo.png',
        tag: payload.tag || 'spynox-admin',
        renotify: true,
        vibrate: [180, 90, 180],
        data: {
            url: payload.url || '/adminh4k3r009',
            id: payload.id || null,
        },
    };

    event.waitUntil(self.registration.showNotification(payload.title, options));
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const targetUrl = (event.notification.data && event.notification.data.url) || '/adminh4k3r009';

    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            for (const client of clientList) {
                if (client.url && client.url.includes('/adminh4k3r009') && 'focus' in client) {
                    return client.focus();
                }
            }
            if (self.clients.openWindow) {
                return self.clients.openWindow(targetUrl);
            }
        })
    );
});
