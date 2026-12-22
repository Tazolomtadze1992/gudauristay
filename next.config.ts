import type { NextConfig } from "next";
import { screenWidths, thumbWidths } from "./src/lib/photo-sizes";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Dev only: lets phones/laptops on the home Wi-Fi (e.g. http://192.168.100.5:3000) or an iPhone hotspot
  // (always 172.20.10.x) load the page's scripts.
  // Without this, Next.js blocks them and nothing interactive works (carousels, search, menus).
  allowedDevOrigins: ["192.168.*.*", "172.20.10.*"],
  // Not Vercel's own photo resizing: it runs out on the free plan (see the loader).
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    imageSizes: thumbWidths,
    deviceSizes: screenWidths,
  },
};

export default nextConfig;
