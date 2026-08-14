import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  skipWaiting: true,
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  workboxOptions: {
    runtimeCaching: [
      {
        urlPattern: /^https:\/\/[abc]\.tile\.openstreetmap\.org\/.*/i,
        handler: "CacheFirst",
        options: {
          cacheName: "osm-tiles",
          expiration: { maxEntries: 500, maxAgeSeconds: 60 * 60 * 24 * 30 },
        },
      },
      {
        urlPattern: /^\/api\/predicciones/i,
        handler: "NetworkFirst",
        options: {
          cacheName: "predicciones-cache",
          networkTimeoutSeconds: 5,
          expiration: { maxAgeSeconds: 60 * 15 },
        },
      },
      {
        urlPattern: /^\/api\/reportes/i,
        handler: "NetworkOnly",
        options: {
          backgroundSync: {
            name: "cola-reportes-offline",
            options: { maxRetentionTime: 24 * 60 },
          },
        },
      },
    ],
  },
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Permissions-Policy",
            value: "geolocation=(self *)",
          },
          {
            key: "Feature-Policy",
            value: "geolocation *",
          },
        ],
      },
    ];
  },
};

export default withPWA(nextConfig);
