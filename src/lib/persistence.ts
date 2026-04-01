import { hasDatabaseUrl } from "@/db/client";
import { getStoredSeriesBySlug, getStoredSeriesBySource, persistSeriesEntry, searchStoredSeries } from "@/db/repositories";
import type { SeriesEntry } from "@/lib/catalog";
import { parseMangaDexSeriesId } from "@/lib/mangadex";
import { parseWeebCentralSeriesId } from "@/lib/weebcentral";
import { parseXbatoSeriesId } from "@/lib/xbato";

export async function searchPersistedSeries(query: string, type: string) {
  if (!hasDatabaseUrl) {
    return [];
  }

  return searchStoredSeries(query, type);
}

export async function getPersistedSeriesBySlug(slug: string) {
  if (!hasDatabaseUrl) {
    return undefined;
  }

  const xbatoId = parseXbatoSeriesId(slug);

  if (xbatoId) {
    return getStoredSeriesBySource("xbato", xbatoId);
  }

  const weebcentralId = parseWeebCentralSeriesId(slug);

  if (weebcentralId) {
    return getStoredSeriesBySource("weebcentral", weebcentralId);
  }

  const mangadexId = parseMangaDexSeriesId(slug);

  if (mangadexId) {
    return getStoredSeriesBySource("mangadex", mangadexId);
  }

  return getStoredSeriesBySlug(slug);
}

export async function persistResolvedSeries(series: SeriesEntry) {
  if (!hasDatabaseUrl || !series.source || series.source === "mock") {
    return series;
  }

  return (await persistSeriesEntry(series)) ?? series;
}
