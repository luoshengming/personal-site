import { clientsClaim } from "workbox-core";
import { ExpirationPlugin } from "workbox-expiration";
import {
  cleanupOutdatedCaches,
  PrecacheFallbackPlugin,
  precacheAndRoute,
} from "workbox-precaching";
import { registerRoute } from "workbox-routing";
import { CacheFirst, NetworkOnly } from "workbox-strategies";

clientsClaim();
self.skipWaiting();
cleanupOutdatedCaches();

const basePath = new URL(self.registration.scope).pathname.replace(/\/$/, "");

precacheAndRoute(self.__WB_MANIFEST, {
  // Pagefind adds ts to its manifest request; q and scope select client-side
  // results, so query strings never change which HTML file is served.
  ignoreURLParametersMatching: [/.*/],
  // Resolve folder URLs without a trailing slash to their precached index.
  urlManipulation: ({ url }) => {
    if (url.pathname.endsWith("/")) return [];
    return [new URL(`${url.pathname}/index.html`, url)];
  },
});

// Covers are generated per build and cached on demand instead of being
// precached, so revisiting a read article works offline without bloating the
// install payload.
registerRoute(
  ({ request, sameOrigin }) =>
    sameOrigin &&
    request.destination === "image" &&
    /\/media\/covers\/[^/]+\.webp$/.test(new URL(request.url).pathname),
  new CacheFirst({
    cacheName: "com-note-covers",
    plugins: [
      new ExpirationPlugin({
        maxEntries: 48,
        maxAgeSeconds: 30 * 24 * 60 * 60,
      }),
    ],
  }),
);

registerRoute(
  ({ request, sameOrigin }) => sameOrigin && request.mode === "navigate",
  new NetworkOnly({
    plugins: [
      new PrecacheFallbackPlugin({
        fallbackURL: `${basePath}/404.html`,
      }),
    ],
  }),
);
