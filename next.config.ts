import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Dev only: lets phones/laptops on the home Wi-Fi (e.g. http://192.168.100.5:3000) load the page's scripts.
  // Without this, Next.js blocks them and nothing interactive works (carousels, search, menus).
  allowedDevOrigins: ["192.168.*.*"],
  images: {
    // Placeholder photos come from Unsplash until the real apartment photos are added.
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
};

export default nextConfig;
