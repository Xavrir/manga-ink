import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/search", "/series/", "/library"],
        disallow: ["/read/"],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
