import type { NextConfig } from "next";

// Photos the owner uploads in /admin are stored in Supabase Storage.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : null;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Dev only: lets phones/laptops on the home Wi-Fi (e.g. http://192.168.100.5:3000) load the page's scripts.
  // Without this, Next.js blocks them and nothing interactive works (carousels, search, menus).
  allowedDevOrigins: ["192.168.*.*"],
  images: {
    remotePatterns: [
      // Placeholder photos of the sample apartments.
      { protocol: "https", hostname: "images.unsplash.com" },
      ...(supabaseHost
        ? [{ protocol: "https" as const, hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
        : []),
    ],
  },
};

export default nextConfig;
