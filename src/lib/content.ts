import { filterSeries, getChapterBySlug, getChapterNeighbors, getSeriesBySlug, type ChapterEntry, type SeriesEntry, seriesCatalog } from "@/lib/catalog";
import {
  getMangaDexChapterPages,
  getMangaDexSeriesById,
  parseMangaDexChapterId,
  parseMangaDexSeriesId,
  searchMangaDexSeries,
} from "@/lib/mangadex";
import { getPersistedSeriesBySlug, persistResolvedSeries, searchPersistedSeries } from "@/lib/persistence";
import {
  getWeebCentralChapterPages,
  getWeebCentralSeriesById,
  parseWeebCentralChapterId,
  parseWeebCentralSeriesId,
  searchWeebCentralSeries,
} from "@/lib/weebcentral";
import {
  getXbatoChapterPages,
  getXbatoSeriesById,
  parseXbatoChapterId,
  parseXbatoSeriesId,
  searchXbatoSeries,
} from "@/lib/xbato";

async function resolveLiveSeriesBySlug(slug: string) {
  const xbatoId = parseXbatoSeriesId(slug);

  if (xbatoId) {
    try {
      return await getXbatoSeriesById(xbatoId);
    } catch {
      return undefined;
    }
  }

  const weebcentralId = parseWeebCentralSeriesId(slug);

  if (weebcentralId) {
    try {
      const slugHint = slug.replace(/--wc-[A-Z0-9]+$/i, "");
      return await getWeebCentralSeriesById(weebcentralId, slugHint);
    } catch {
      return undefined;
    }
  }

  const mangadexId = parseMangaDexSeriesId(slug);

  if (mangadexId) {
    try {
      return await getMangaDexSeriesById(mangadexId);
    } catch {
      return undefined;
    }
  }

  return getSeriesBySlug(slug);
}

export async function getSearchResults(query: string, type: string) {
  if (!query.trim()) {
    return filterSeries(query, type);
  }

  const persisted = await searchPersistedSeries(query, type);

  if (persisted.length) {
    return persisted;
  }

  const [xbatoResults, weebcentralResults, mangadexResults] = await Promise.allSettled([
    searchXbatoSeries(query, type),
    searchWeebCentralSeries(query, type),
    searchMangaDexSeries(query, type),
  ]);

  const merged = [
    ...(xbatoResults.status === "fulfilled" ? xbatoResults.value : []),
    ...(weebcentralResults.status === "fulfilled" ? weebcentralResults.value : []),
    ...(mangadexResults.status === "fulfilled" ? mangadexResults.value : []),
  ];

  await Promise.all(merged.map((series) => persistResolvedSeries(series)));

  return merged.length ? merged : filterSeries(query, type);
}

export async function resolveSeriesBySlug(slug: string) {
  const persisted = await getPersistedSeriesBySlug(slug);

  if (persisted) {
    return persisted;
  }

  const liveSeries = await resolveLiveSeriesBySlug(slug);

  if (!liveSeries) {
    return undefined;
  }

  return persistResolvedSeries(liveSeries);
}

export async function resolveReaderPayload(slug: string, chapterSlug: string): Promise<{
  series?: SeriesEntry;
  chapter?: ChapterEntry;
  older?: ChapterEntry;
  newer?: ChapterEntry;
  pageImages?: string[];
}> {
  const series = await resolveSeriesBySlug(slug);

  if (!series) {
    return {};
  }

  const chapter = getChapterBySlug(series, chapterSlug);

  if (!chapter) {
    return { series };
  }

  const { newer, older } = getChapterNeighbors(series, chapter.slug);
  const chapterId =
    chapter.source === "xbato"
      ? chapter.sourceId || parseXbatoChapterId(chapter.slug)
      : chapter.source === "weebcentral"
        ? chapter.sourceId || parseWeebCentralChapterId(chapter.slug)
        : chapter.source === "mangadex"
          ? chapter.sourceId || parseMangaDexChapterId(chapter.slug)
          : undefined;

  let pageImages = chapter.pageImages;

  if (chapterId) {
    try {
      pageImages = chapter.source === "xbato"
        ? await getXbatoChapterPages(parseXbatoSeriesId(series.slug) || "", chapterId)
        : chapter.source === "weebcentral"
          ? await getWeebCentralChapterPages(chapterId)
          : await getMangaDexChapterPages(chapterId);
    } catch {
      pageImages = undefined;
    }
  }

  return {
    series,
    chapter: pageImages?.length
      ? {
          ...chapter,
          pageCount: pageImages.length,
          pageImages,
        }
      : chapter,
    older,
    newer,
    pageImages,
  };
}

export function getStaticSeriesParams() {
  return seriesCatalog.map((series) => ({ slug: series.slug }));
}
