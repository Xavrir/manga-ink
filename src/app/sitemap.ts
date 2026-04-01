import type { MetadataRoute } from "next";

import { buildReaderHref, getLatestChapter, seriesCatalog } from "@/lib/catalog";
import { siteConfig } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.url;

  const seriesEntries = seriesCatalog.flatMap((series) => [
    {
      url: `${baseUrl}/series/${series.slug}`,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}${buildReaderHref(series.slug, getLatestChapter(series).slug)}`,
      lastModified: new Date(),
    },
  ]);

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/search`,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/library`,
      lastModified: new Date(),
    },
    ...seriesEntries,
  ];
}
