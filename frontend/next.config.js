/** @type {import('next').NextConfig} **/

const withPWAInit = require("next-pwa");
const dotenv = require("dotenv");

dotenv.config({ path: "../.env" });

const withPWA = withPWAInit({
  dest: "public/files",
  register: true,
  // ── Fix: prevent SW from being treated as stale after 30 min of inactivity ──
  // By default Workbox's `clientsClaim` + navigation preload can cause a full
  // reload when the SW wakes after the browser suspends it (~30 min idle).
  // Setting runtimeCaching with a short revalidation window and disabling
  // `reloadOnOnline` stops the involuntary refresh.
  reloadOnOnline: false,
  // Disable auto-update check that triggers a hard reload on re-focus
  cacheOnFrontEndNav: true,
  fallbacks: {
    document: "/_offline",
  },
  // ── Moved to top-level (next-pwa plugin options, not Workbox options) ──
  // Don't force-activate a new SW while the user has open tabs — prevents
  // surprise reloads caused by SW lifecycle transitions after 30 min idle.
  skipWaiting: false,
  clientsClaim: false,
  runtimeCaching: [
    {
      // Free exchange-rate APIs of the currency converter: network-first, so a rate is never a week old
      // (the generic rule below would serve the cached answer first). Offline, the last answer is used.
      urlPattern: /^https:\/\/(open\.er-api\.com|cdn\.jsdelivr\.net|latest\.currency-api\.pages\.dev)\/.*/i,
      handler: "NetworkFirst",
      options: {
        cacheName: "currency-rates",
        networkTimeoutSeconds: 8,
        expiration: { maxEntries: 32, maxAgeSeconds: 60 * 60 * 24 },
        cacheableResponse: { statuses: [0, 200] },
      },
    },
    {
      // API routes: network-first, fall back to cache — keeps data fresh
      // without forcing a page reload on reconnect.
      urlPattern: /^https?:\/\/.*\/api\/.*/i,
      handler: "NetworkFirst",
      options: {
        cacheName: "api-cache",
        networkTimeoutSeconds: 10,
        expiration: { maxEntries: 64, maxAgeSeconds: 60 * 60 * 24 }, // 24 h
        cacheableResponse: { statuses: [0, 200] },
      },
    },
    {
      // Pages: stale-while-revalidate so the SW never triggers a reload on
      // idle wakeup — it serves the cached page instantly and revalidates
      // in the background.
      urlPattern: /^https?:\/\/.*$/i,
      handler: "StaleWhileRevalidate",
      options: {
        cacheName: "pages-cache",
        expiration: { maxEntries: 128, maxAgeSeconds: 60 * 60 * 24 * 7 },
        cacheableResponse: { statuses: [0, 200] },
      },
    },
  ],
});

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  turbopack: {
    
  },
  experimental: {
    cpus: 2, // Prevents Next.js from spawning 47 workers on Render
    // app/global-not-found.tsx: unknown addresses get a real 404 (the [locale] layout streams, so it cannot give one)
    globalNotFound: true,
    turbopackFileSystemCacheForBuild: false, // Reduces peak memory in CI/CD
  },
  compiler: {
    removeConsole: false,
  },
  reactStrictMode: true,

  // The goals app is now the Progress Tracker: old links (bookmarks, shared links) keep working.
  async redirects() {
    return [
      { source: "/goals", destination: "/progress-tracker", permanent: true },
      { source: "/goals/:path*", destination: "/progress-tracker/:path*", permanent: true },
      { source: "/:locale(en|ar|fa|es|ru)/goals", destination: "/:locale/progress-tracker", permanent: true },
      { source: "/:locale(en|ar|fa|es|ru)/goals/:path*", destination: "/:locale/progress-tracker/:path*", permanent: true },
      // the old address of the Images app
      { source: "/photo-gallery", destination: "/images", permanent: true },
      { source: "/:locale(en|ar|fa|es|ru)/photo-gallery", destination: "/:locale/images", permanent: true },
    ];
  },

  // The mini-app pictures (public/images/...): the browser keeps them for 24 hours, then shows the old copy
  // while it fetches a fresh one. A changed picture needs a new file name (or ?v=2) to show at once.
  async headers() {
    return [
      {
        source: "/images/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=86400" },
        ],
      },
    ];
  },

  // ── Proxy rewrites (replaces any middleware-based proxy logic) ────────────
  // Next.js rewrites are the recommended way to proxy external API calls.
  // This avoids running middleware on every request and keeps the edge
  // function lightweight.
  async rewrites() {
    const backendURL = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!backendURL) return [];
    return [
      {
        source: "/api/proxy/:path*",
        destination: `${backendURL}/:path*`,
      },
    ];
  },
};

module.exports =
  process.env.NODE_ENV === "development" ? nextConfig : withPWA(nextConfig);