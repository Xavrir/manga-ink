import { cache } from "react";

import { type AccentName, type ChapterEntry, type SeriesEntry } from "@/lib/catalog";
import { siteConfig } from "@/lib/site";

const API_BASE_URL = "https://api.mangadex.org";
const CONTENT_RATINGS = ["safe", "suggestive"];
const ACCENTS: AccentName[] = ["sage", "vermillion", "gold", "indigo"];

type LocalizedString = Record<string, string>;

type MangaDexResponse<T> = {
  data: T;
  total?: number;
};

type MangaDexRelationship = {
  id: string;
  type: string;
  attributes?: {
    fileName?: string;
    name?: string;
  };
};

type MangaDexTag = {
  id: string;
  attributes?: {
    name?: LocalizedString;
  };
};

type MangaDexManga = {
  id: string;
  attributes: {
    title: LocalizedString;
    altTitles?: LocalizedString[];
    description?: LocalizedString;
    status?: "ongoing" | "completed" | "hiatus" | "cancelled";
    tags?: MangaDexTag[];
    originalLanguage?: string;
    year?: number | null;
  };
  relationships?: MangaDexRelationship[];
};

type MangaDexChapter = {
  id: string;
  attributes: {
    chapter?: string | null;
    title?: string | null;
    translatedLanguage?: string;
    publishAt?: string;
    pages?: number;
  };
};

type MangaDexAtHome = {
  baseUrl: string;
  chapter: {
    hash: string;
    data: string[];
    dataSaver: string[];
  };
};

function createHeaders() {
  return {
    "User-Agent": process.env.MANGADEX_USER_AGENT || `${siteConfig.name}/0.1 (+${siteConfig.url})`,
  };
}

async function fetchMangaDex<T>(path: string, init?: { params?: URLSearchParams; revalidate?: number }) {
  const url = new URL(path, API_BASE_URL);

  if (init?.params) {
    url.search = init.params.toString();
  }

  const response = await fetch(url, {
    headers: createHeaders(),
    next: {
      revalidate: init?.revalidate ?? 300,
    },
  });

  if (!response.ok) {
    throw new Error(`MangaDex request failed: ${response.status} ${response.statusText}`);
  }

  return (await response.json()) as T;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 72);
}

function readLocalizedString(value?: LocalizedString) {
  if (!value) {
    return "";
  }

  return value.en ?? Object.values(value)[0] ?? "";
}

function readAltTitle(value?: LocalizedString[]) {
  if (!value?.length) {
    return "";
  }

  for (const item of value) {
    const localized = readLocalizedString(item);

    if (localized) {
      return localized;
    }
  }

  return "";
}

function inferType(originalLanguage?: string): SeriesEntry["type"] {
  if (!originalLanguage) {
    return "Manga";
  }

  if (originalLanguage.startsWith("ko")) {
    return "Manhwa";
  }

  if (originalLanguage.startsWith("zh")) {
    return "Manhua";
  }

  return "Manga";
}

function inferAccent(value: string): AccentName {
  const total = value.split("").reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return ACCENTS[total % ACCENTS.length] ?? "sage";
}

function humanizeStatus(status?: MangaDexManga["attributes"]["status"]): SeriesEntry["status"] {
  if (status === "completed") {
    return "Complete";
  }

  if (status === "hiatus") {
    return "Hiatus";
  }

  return "Ongoing";
}

function findRelationship(relationships: MangaDexRelationship[] | undefined, type: string) {
  return relationships?.find((relationship) => relationship.type === type);
}

function buildCoverUrl(mangaId: string, fileName?: string, size: 512 | 256 = 512) {
  if (!fileName) {
    return undefined;
  }

  const sourceUrl = `https://uploads.mangadex.org/covers/${mangaId}/${fileName}.${size}.jpg`;
  return `/api/mangadex/image?url=${encodeURIComponent(sourceUrl)}`;
}

export function buildMangaDexSeriesSlug(title: string, id: string) {
  return `${slugify(title || "series")}--${id}`;
}

export function parseMangaDexSeriesId(slug: string) {
  const match = slug.match(/--([0-9a-f-]{36})$/i);
  return match?.[1];
}

export function buildMangaDexChapterSlug(chapter: { label: string; title: string; id: string; number: string }) {
  const titlePart = slugify(`${chapter.label}-${chapter.title || chapter.number}`) || `chapter-${chapter.number || "entry"}`;
  return `${titlePart}--${chapter.id}`;
}

export function parseMangaDexChapterId(slug: string) {
  const match = slug.match(/--([0-9a-f-]{36})$/i);
  return match?.[1];
}

function relativePublishedAt(publishAt?: string) {
  if (!publishAt) {
    return "recently";
  }

  const published = new Date(publishAt).getTime();
  const hours = Math.max(1, Math.round((Date.now() - published) / (1000 * 60 * 60)));

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.round(hours / 24);

  if (days < 30) {
    return `${days}d ago`;
  }

  const months = Math.round(days / 30);
  return `${months}mo ago`;
}

function chapterSortValue(chapter: MangaDexChapter) {
  const numeric = Number.parseFloat(chapter.attributes.chapter || "0");

  if (!Number.isNaN(numeric) && numeric > 0) {
    return numeric;
  }

  return new Date(chapter.attributes.publishAt || 0).getTime();
}

function mapChapter(chapter: MangaDexChapter): ChapterEntry {
  const chapterNumber = chapter.attributes.chapter || "special";
  const chapterTitle = chapter.attributes.title || "Archive folio";
  const chapterLabel = chapter.attributes.chapter ? `Chapter ${chapter.attributes.chapter}` : "Special";

  return {
    source: "mangadex",
    sourceId: chapter.id,
    slug: buildMangaDexChapterSlug({
      id: chapter.id,
      label: chapterLabel,
      title: chapterTitle,
      number: chapterNumber,
    }),
    number: chapterNumber,
    label: chapterLabel,
    title: chapterTitle,
    released: relativePublishedAt(chapter.attributes.publishAt),
    pageCount: chapter.attributes.pages || 0,
    fresh: relativePublishedAt(chapter.attributes.publishAt).includes("h ago"),
  };
}

function mapManga(manga: MangaDexManga, chapters: ChapterEntry[] = []): SeriesEntry {
  const title = readLocalizedString(manga.attributes.title) || "Untitled";
  const description = readLocalizedString(manga.attributes.description) || "No description available yet from MangaDex.";
  const coverFileName = findRelationship(manga.relationships, "cover_art")?.attributes?.fileName;
  const coverImage = buildCoverUrl(manga.id, coverFileName, 512);
  const heroImage = buildCoverUrl(manga.id, coverFileName, 512);
  const tags = (manga.attributes.tags || [])
    .map((tag) => readLocalizedString(tag.attributes?.name))
    .filter(Boolean)
    .slice(0, 4);
  const author = findRelationship(manga.relationships, "author")?.attributes?.name || "Unknown author";

  return {
    source: "mangadex",
    sourceId: manga.id,
    slug: buildMangaDexSeriesSlug(title, manga.id),
    title,
    altTitle: readAltTitle(manga.attributes.altTitles) || "Live MangaDex import",
    author,
    year: manga.attributes.year || new Date().getFullYear(),
    type: inferType(manga.attributes.originalLanguage),
    status: humanizeStatus(manga.attributes.status),
    accent: inferAccent(manga.id),
    seal: "MangaDex",
    kicker: tags[0] || "Live catalog",
    description,
    pitch: "Live metadata and chapter listings powered directly by MangaDex for MVP validation.",
    tags: tags.length ? tags : ["Catalog"],
    readingDirection: inferType(manga.attributes.originalLanguage) === "Manhwa" ? "LTR" : "RTL",
    coverImage,
    heroImage,
    chapters,
  };
}

export async function searchMangaDexSeries(query: string, type: string) {
  const params = new URLSearchParams();

  if (query.trim()) {
    params.set("title", query.trim());
  }

  params.set("limit", "20");
  params.set("hasAvailableChapters", "true");
  params.set("order[latestUploadedChapter]", "desc");
  params.append("includes[]", "cover_art");
  params.append("includes[]", "author");
  params.append("availableTranslatedLanguage[]", "en");

  for (const rating of CONTENT_RATINGS) {
    params.append("contentRating[]", rating);
  }

  const response = await fetchMangaDex<MangaDexResponse<MangaDexManga[]>>("/manga", {
    params,
    revalidate: 300,
  });

  return response.data
    .map((manga) => mapManga(manga))
    .filter((series) => type === "all" || series.type.toLowerCase() === type.toLowerCase());
}

export const getMangaDexSeriesById = cache(async (id: string) => {
  const params = new URLSearchParams();
  params.append("includes[]", "cover_art");
  params.append("includes[]", "author");
  params.append("includes[]", "artist");

  const [mangaResponse, feedResponse] = await Promise.all([
    fetchMangaDex<MangaDexResponse<MangaDexManga>>(`/manga/${id}`, {
      params,
      revalidate: 3600,
    }),
    fetchMangaDex<MangaDexResponse<MangaDexChapter[]>>(`/manga/${id}/feed`, {
      params: new URLSearchParams([
        ["limit", "100"],
        ["order[chapter]", "desc"],
        ["order[volume]", "desc"],
        ["includeEmptyPages", "0"],
        ["includeExternalUrl", "0"],
        ["translatedLanguage[]", "en"],
        ["contentRating[]", "safe"],
        ["contentRating[]", "suggestive"],
      ]),
      revalidate: 600,
    }),
  ]);

  const chapters = feedResponse.data
    .filter((chapter) => chapter.attributes.translatedLanguage === "en")
    .sort((left, right) => chapterSortValue(right) - chapterSortValue(left))
    .map((chapter) => mapChapter(chapter));

  return mapManga(mangaResponse.data, chapters);
});

export async function getMangaDexAtHomeServer(chapterId: string) {
  return fetchMangaDex<MangaDexAtHome>(`/at-home/server/${chapterId}`, {
    revalidate: 300,
  });
}

export async function getMangaDexChapterPages(chapterId: string) {
  const response = await getMangaDexAtHomeServer(chapterId);

  const fileNames = response.chapter.dataSaver.length ? response.chapter.dataSaver : response.chapter.data;
  const folder = response.chapter.dataSaver.length ? "data-saver" : "data";

  return fileNames.map((fileName, index) => {
    const sourceUrl = `${response.baseUrl}/${folder}/${response.chapter.hash}/${fileName}`;
    return `/api/mangadex/image?url=${encodeURIComponent(sourceUrl)}&chapterId=${encodeURIComponent(chapterId)}&page=${index}&quality=${folder}`;
  });
}
