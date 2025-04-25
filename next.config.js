/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful
 * for Docker builds.
 */
import "./src/env.js";

/** @type {import("next").NextConfig} */
const config = {
  reactStrictMode: false,
  images: {
    domains: ["patreon-delivery.nbg1.your-objectstorage.com"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "c10.patreonusercontent.com",
      },
      {
        protocol: "https",
        hostname: "patreon-delivery.nbg1.your-objectstorage.com",
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "1000mb",
    },
  },
};

export default config;
