import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** Lets search engines read the public site, keeps them out of the admin panel and the API. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
