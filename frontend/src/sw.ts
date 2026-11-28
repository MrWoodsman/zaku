/// <reference lib="webworker" />
export {};

declare const self: ServiceWorkerGlobalScope;

import { precacheAndRoute } from "workbox-precaching";
import { clientsClaim } from "workbox-core";

// Injected at build time by vite-plugin-pwa - replaces everything the old
// auto-generated (generateSW) service worker used to do.
precacheAndRoute(self.__WB_MANIFEST);

// registerType: "autoUpdate" needs the new SW to take over immediately -
// generateSW did this for us automatically, injectManifest doesn't.
self.skipWaiting();
clientsClaim();

self.addEventListener("push", (event) => {
  if (!event.data) return;

  const data = event.data.json();

  // "renotify" is missing from lib.webworker.d.ts's NotificationOptions even
  // though every browser supports it - cast to work around the stale typing.
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/192x192.png",
      badge: "/192x192.png",
      tag: data.tag,
      renotify: data.renotify ?? false,
      // Where a tap leads, e.g. /deposit or /shopping/<listId>
      data: { url: data.url ?? "/" },
    } as NotificationOptions),
  );
});

// Reuse an open app window if there is one (navigate + focus), otherwise open a new one
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url: string = event.notification.data?.url ?? "/";

  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const existing = windows[0];
      if (existing) {
        await existing.navigate(url).catch(() => undefined);
        await existing.focus();
        return;
      }
      await self.clients.openWindow(url);
    })(),
  );
});
