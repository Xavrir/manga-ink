import { cache } from "react";

import type { AccentName, ChapterEntry, SeriesEntry } from "@/lib/catalog";
import { siteConfig } from "@/lib/site";

const XBATO_BASE_URL = process.env.XBATO_BASE_URL || "https://xbato.co.uk";
const ACCENTS: AccentName[] = ["sage", "gold", "vermillion", "indigo"];
const XBATO_CHAPTER_SEPARATOR = "__";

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

function decodeHtml(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function stripTags(value: string) {
  return decodeHtml(value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));
}

function relativePublishedAt(value?: string) {
  if (!value) {
    return "recently";
  }

  const normalized = value.replace(/\s+/g, " ").trim();
  const dayMatch = normalized.match(/(\d+)\s*day/i);
  const hourMatch = normalized.match(/(\d+)\s*hour/i);
  const minMatch = normalized.match(/(\d+)\s*min/i);

  if (minMatch) {
    return `${minMatch[1]}m ago`;
  }

  if (hourMatch) {
    return `${hourMatch[1]}h ago`;
  }

  if (dayMatch) {
    return `${dayMatch[1]}d ago`;
  }

  return normalized;
}

function inferAccent(value: string): AccentName {
  const total = value.split("").reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return ACCENTS[total % ACCENTS.length] ?? "sage";
}

async function fetchXbato(path: string, init?: { revalidate?: number; timeoutMs?: number; noCache?: boolean }) {
  const url = new URL(path, XBATO_BASE_URL);
  const controller = new AbortController();
  const timeoutMs = init?.timeoutMs ?? 30000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": process.env.XBATO_USER_AGENT || `${siteConfig.name}/0.1 (+${siteConfig.url})`,
      },
      ...(init?.noCache ? { cache: "no-store" as const } : { next: { revalidate: init?.revalidate ?? 300 } }),
    });

    if (!response.ok) {
      throw new Error(`Xbato request failed: ${response.status} ${response.statusText}`);
    }

    return await response.text();
  } finally {
    clearTimeout(timeoutId);
  }
}

export function buildXbatoSeriesSlug(title: string, sourceId: string) {
  return `${slugify(title || sourceId)}--xb-${sourceId}`;
}

function buildXbatoChapterSourceId(seriesId: string, chapterSlug: string) {
  return `${seriesId}${XBATO_CHAPTER_SEPARATOR}${chapterSlug}`;
}

function splitXbatoChapterSourceId(sourceId: string) {
  const [seriesId, ...chapterParts] = sourceId.split(XBATO_CHAPTER_SEPARATOR);
  return {
    seriesId,
    chapterSlug: chapterParts.join(XBATO_CHAPTER_SEPARATOR),
  };
}

export function buildXbatoChapterSlug(label: string, sourceId: string) {
  return `${slugify(label || sourceId)}--xb-${sourceId}`;
}

export function parseXbatoSeriesId(slug: string) {
  const match = slug.match(/--xb-([a-z0-9-]+)$/i);
  return match?.[1];
}

export function parseXbatoChapterId(slug: string) {
  const match = slug.match(/--xb-([a-z0-9._-]+)$/i);
  return match?.[1];
}

function buildXbatoImageProxy(url: string) {
  return `/api/xbato/image?url=${encodeURIComponent(url)}`;
}

const getComicSitemapUrls = cache(async () => {
  const xml = await fetchXbato('/sitemap-comic-1.xml', { revalidate: 1800 });
  return Array.from(xml.matchAll(/<loc>(https:\/\/xbato\.co\.uk\/manga\/[^<]+)<\/loc>/gi)).map((match) => match[1]);
});

const getChapterSitemapUrls = cache(async () => {
  const xml = await fetchXbato('/sitemap-chapter-1.xml', { revalidate: 1800, noCache: true, timeoutMs: 120000 });
  return Array.from(xml.matchAll(/<loc>(https:\/\/xbato\.co\.uk\/read\/[^<]+)<\/loc>/gi)).map((match) => match[1]);
});

function mapType(value: string): SeriesEntry["type"] {
  const normalized = value.toLowerCase();
  if (normalized.includes('manhwa')) return 'Manhwa';
  if (normalized.includes('manhua')) return 'Manhua';
  return 'Manga';
}

function mapStatus(value: string): SeriesEntry["status"] {
  const normalized = value.toLowerCase();
  if (normalized.includes('complete')) return 'Complete';
  if (normalized.includes('hiatus') || normalized.includes('cancel')) return 'Hiatus';
  return 'Ongoing';
}

function parseSearchResults(html: string, requestedType: string) {
  const regex = /<a href="https:\/\/xbato\.co\.uk\/manga\/([^"]+)" class="poster">[\s\S]*?<img[^>]+data-src="([^"]+)"[^>]+alt="([^"]+)"[\s\S]*?<div class="info">[\s\S]*?<a href="https:\/\/xbato\.co\.uk\/type\/([^"]+)" class="type"[^>]*>\s*([^<]+)\s*<\/a>[\s\S]*?<a href="https:\/\/xbato\.co\.uk\/manga\/">([^<]+)<\/a>/gi;
  const seen = new Set<string>();
  const results: SeriesEntry[] = [];

  for (const match of html.matchAll(regex)) {
    const sourceId = match[1];
    if (!sourceId || seen.has(sourceId)) continue;
    seen.add(sourceId);

    const type = mapType(match[5] || match[4] || 'Manga');
    if (requestedType !== 'all' && requestedType.toLowerCase() !== type.toLowerCase()) continue;

    const title = decodeHtml(match[6] || match[3]);
    const coverImage = buildXbatoImageProxy(match[2]);

    results.push({
      source: 'xbato',
      sourceId,
      slug: buildXbatoSeriesSlug(title, sourceId),
      title,
      altTitle: 'Live Xbato import',
      author: 'Unknown author',
      year: new Date().getFullYear(),
      type,
      status: 'Ongoing',
      accent: inferAccent(sourceId),
      seal: 'Xbato',
      kicker: 'Primary scrape',
      description: `Quick search result scraped from Xbato for ${title}.`,
      pitch: 'Scraped live from Xbato search results as the primary catalog source.',
      tags: ['Xbato'],
      readingDirection: type === 'Manhwa' ? 'LTR' : 'RTL',
      coverImage,
      heroImage: undefined,
      chapters: [],
    });
  }

  return results;
}

async function getChapterListForSeries(sourceId: string) {
  const urls = await getChapterSitemapUrls();
  const prefix = `${XBATO_BASE_URL}/read/${sourceId}/`;

  return urls
    .filter((url) => url.startsWith(prefix))
    .map((url) => {
      const chapterSlug = url.split('/').pop() || '';
      const chapterSourceId = buildXbatoChapterSourceId(sourceId, chapterSlug);
      const decoded = decodeURIComponent(chapterSlug);
      const labelCore = decoded.replace(/-/g, ' ');
      const label = labelCore.startsWith('chapter ') ? `Chapter ${labelCore.replace(/^chapter\s+/i, '')}` : decoded;

      return {
        source: 'xbato',
        sourceId: chapterSourceId,
        slug: buildXbatoChapterSlug(label, chapterSourceId),
        number: label.replace(/^Chapter\s+/i, ''),
        label,
        title: label,
        released: 'catalog indexed',
        pageCount: 0,
      } satisfies ChapterEntry;
    })
    .sort((left, right) => right.label.localeCompare(left.label, undefined, { numeric: true, sensitivity: 'base' }));
}

export async function searchXbatoSeries(query: string, type: string) {
  const html = await fetchXbato(`/filter?keyword=${encodeURIComponent(query)}`, { revalidate: 300 });
  return parseSearchResults(html, type).slice(0, 12);
}

export async function getXbatoSeriesById(sourceId: string) {
  const html = await fetchXbato(`/manga/${sourceId}`, { revalidate: 900 });
  const title = decodeHtml(html.match(/<h1[^>]*itemprop="name"[^>]*>([^<]+)<\/h1>/i)?.[1] || sourceId);
  const altTitle = stripTags(html.match(/<h6>([\s\S]*?)<\/h6>/i)?.[1] || '');
  const status = decodeHtml(html.match(/<div class="info">[\s\S]*?<p>([^<]+)<\/p>/i)?.[1] || 'Ongoing');
  const type = decodeHtml(html.match(/<div class="min-info">[\s\S]*?<a[^>]*type\/[^>]*>\s*([^<]+)\s*<\/a>/i)?.[1] || 'Manga');
  const description = stripTags(html.match(/<div class="description">([\s\S]*?)<\/div>/i)?.[1] || 'No description available from Xbato.');
  const tags = Array.from(html.matchAll(/<a href="https:\/\/xbato\.co\.uk\/genre\/([^"]+)">([^<]+)<\/a>/gi)).map((match) => decodeHtml(match[2])).filter(Boolean).slice(0, 6);
  const chapterFallback = Array.from(html.matchAll(/<li class="item"[^>]*>\s*<a href="https:\/\/xbato\.co\.uk\/read\/[^/]+\/([^"']+)" title="([^"]+)">[\s\S]*?<span>([^<]+)<\/span>/gi)).map((match) => ({
    source: 'xbato',
    sourceId: buildXbatoChapterSourceId(sourceId, match[1]),
    slug: buildXbatoChapterSlug(match[2], buildXbatoChapterSourceId(sourceId, match[1])),
    number: match[2].replace(/^Chapter\s+/i, ''),
    label: decodeHtml(match[2]),
    title: decodeHtml(match[2]),
    released: relativePublishedAt(match[3]),
    pageCount: 0,
  } satisfies ChapterEntry));
  let chapters: ChapterEntry[];
  try {
    chapters = await getChapterListForSeries(sourceId);
  } catch {
    chapters = chapterFallback;
  }
  const coverImage = undefined;

  return {
    source: 'xbato',
    sourceId,
    slug: buildXbatoSeriesSlug(title, sourceId),
    title,
    altTitle: altTitle || 'Live Xbato import',
    author: 'Unknown author',
    year: new Date().getFullYear(),
    type: mapType(type),
    status: mapStatus(status),
    accent: inferAccent(sourceId),
    seal: 'Xbato',
    kicker: tags[0] || 'Primary scrape',
    description,
    pitch: 'Scraped live from Xbato as the primary manga source, with full chapter catalogs from the site sitemap.',
    tags: tags.length ? tags : ['Xbato'],
    readingDirection: mapType(type) === 'Manhwa' ? 'LTR' : 'RTL',
    coverImage,
    heroImage: undefined,
    chapters,
  } satisfies SeriesEntry;
}

export async function getXbatoChapterPages(sourceId: string, chapterId: string) {
  const { seriesId, chapterSlug } = splitXbatoChapterSourceId(chapterId);
  const resolvedSeriesId = seriesId || sourceId;
  const resolvedChapterSlug = chapterSlug || chapterId;

  void resolvedSeriesId;
  void resolvedChapterSlug;

  // Xbato chapter images are currently protected by a Cloudflare challenge on the CDN.
  // Keep the adapter catalog-first for now and let readable chapter sources win in the DB.
  return [] as string[];
}

export async function getXbatoCatalogSeed(limit = 100) {
  const urls = await getComicSitemapUrls();
  return urls.slice(0, limit).map((url) => url.replace(`${XBATO_BASE_URL}/manga/`, ''));
}
