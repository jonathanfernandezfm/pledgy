/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful
 * for Docker builds.
 */
import "./src/env.js";

/** @type {import("next").NextConfig} */
const config = {
  reactStrictMode: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "c10.patreonusercontent.com",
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
