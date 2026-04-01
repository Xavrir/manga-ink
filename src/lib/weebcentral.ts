import { cache } from "react";

import type { AccentName, ChapterEntry, SeriesEntry } from "@/lib/catalog";
import { siteConfig } from "@/lib/site";

const WEEBCENTRAL_BASE_URL = "https://weebcentral.com";
const ACCENTS: AccentName[] = ["gold", "sage", "vermillion", "indigo"];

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

  const published = new Date(value).getTime();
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

function inferAccent(value: string): AccentName {
  const total = value.split("").reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return ACCENTS[total % ACCENTS.length] ?? "gold";
}

async function fetchWeebCentral(path: string, init?: { method?: string; body?: URLSearchParams; revalidate?: number; headers?: Record<string, string>; timeoutMs?: number; noCache?: boolean }) {
  const url = new URL(path, WEEBCENTRAL_BASE_URL);
  const controller = new AbortController();
  const timeoutMs = init?.timeoutMs ?? 30000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: init?.method || "GET",
      body: init?.body,
      signal: controller.signal,
      headers: {
        "User-Agent": process.env.WEEBCENTRAL_USER_AGENT || `${siteConfig.name}/0.1 (+${siteConfig.url})`,
        ...(init?.body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
        ...(init?.headers || {}),
      },
      ...(init?.noCache
        ? { cache: "no-store" as const }
        : { next: { revalidate: init?.revalidate ?? 300 } }),
    });

    if (!response.ok) {
      throw new Error(`WeebCentral request failed: ${response.status} ${response.statusText}`);
    }

    return await response.text();
  } finally {
    clearTimeout(timeoutId);
  }
}

function mapType(value: string): SeriesEntry["type"] {
  const normalized = value.toLowerCase();

  if (normalized.includes("manhwa")) {
    return "Manhwa";
  }

  if (normalized.includes("manhua")) {
    return "Manhua";
  }

  return "Manga";
}

function mapStatus(value: string): SeriesEntry["status"] {
  const normalized = value.toLowerCase();

  if (normalized.includes("complete")) {
    return "Complete";
  }

  if (normalized.includes("hiatus") || normalized.includes("cancel")) {
    return "Hiatus";
  }

  return "Ongoing";
}

function buildWeebCentralImageProxy(url: string) {
  return `/api/weebcentral/image?url=${encodeURIComponent(url)}`;
}

export function buildWeebCentralSeriesSlug(title: string, id: string) {
  return `${slugify(title || "series")}--wc-${id}`;
}

export function buildWeebCentralChapterSlug(label: string, id: string) {
  return `${slugify(label || "chapter")}--wc-${id}`;
}

export function parseWeebCentralSeriesId(slug: string) {
  const match = slug.match(/--wc-([A-Z0-9]+)$/i);
  return match?.[1];
}

export function parseWeebCentralChapterId(slug: string) {
  const match = slug.match(/--wc-([A-Z0-9]+)$/i);
  return match?.[1];
}

function parseWeebCentralSearchResults(html: string, requestedType: string) {
  const regex = /<a href="https:\/\/weebcentral\.com\/series\/([A-Z0-9]+)\/([^"]+)" class="btn join-item h-20">[\s\S]*?<img [^>]*alt="([^"]+) cover"[\s\S]*?<div class="flex-1 overflow-hidden text-left text-ellipsis leading-normal line-clamp-2">\s*([^<]+?)\s*<\/div>/gi;
  const results: SeriesEntry[] = [];
  const seen = new Set<string>();

  for (const match of html.matchAll(regex)) {
    const sourceId = match[1];
    const displayTitle = decodeHtml(match[4] || match[3]);

    if (!sourceId || seen.has(sourceId)) {
      continue;
    }

    seen.add(sourceId);

    const type = "Manga" as const;

    if (requestedType !== "all" && requestedType.toLowerCase() !== type.toLowerCase()) {
      continue;
    }

    results.push({
      source: "weebcentral",
      sourceId,
      slug: buildWeebCentralSeriesSlug(displayTitle, sourceId),
      title: displayTitle,
      altTitle: "Live WeebCentral import",
      author: "Unknown author",
      year: new Date().getFullYear(),
      type,
      status: "Ongoing",
      accent: inferAccent(sourceId),
      seal: "WeebCentral",
      kicker: "Scraped source",
      description: `Quick search result scraped from WeebCentral for ${displayTitle}.`,
      pitch: "Scraped live from WeebCentral search results for broader catalog coverage.",
      tags: ["WeebCentral"],
      readingDirection: "RTL",
      coverImage: buildWeebCentralImageProxy(`https://temp.compsci88.com/cover/fallback/${sourceId}.jpg`),
      heroImage: buildWeebCentralImageProxy(`https://temp.compsci88.com/cover/fallback/${sourceId}.jpg`),
      chapters: [],
    });
  }

  return results;
}

function parseSeriesField(html: string, label: string) {
  const match = html.match(new RegExp(`<strong>${label}:<\\/strong>[\\s\\S]*?<a[^>]*>([^<]+)<\\/a>|<strong>${label}:<\\/strong>[\\s\\S]*?<span>([^<]+)<\\/span>`, "i"));
  return decodeHtml(match?.[1] || match?.[2] || "");
}

function parseSeriesTags(html: string) {
  const tagsBlock = html.match(/<strong>Tags\(s\):<\/strong>([\s\S]*?)<\/li>/i)?.[1] || "";
  return Array.from(tagsBlock.matchAll(/<a [^>]*>([^<]+)<\/a>/gi)).map((match) => decodeHtml(match[1])).filter(Boolean);
}

function parseSeriesDescription(html: string) {
  const match = html.match(/<strong>Description<\/strong>\s*<p class="whitespace-pre-wrap break-words">([\s\S]*?)<\/p>/i);
  return stripTags(match?.[1] || "No description available from WeebCentral.");
}

function parseWeebCentralChapters(html: string) {
  const regex = /<a href="https:\/\/weebcentral\.com\/chapters\/([A-Z0-9]+)"[^>]*>[\s\S]*?<span class="">([^<]+)<\/span>[\s\S]*?<time[^>]*datetime="([^"]*)"[^>]*>[^<]*<\/time>/gi;
  const chapters: ChapterEntry[] = [];
  const seen = new Set<string>();

  for (const match of html.matchAll(regex)) {
    const sourceId = match[1];

    if (!sourceId || seen.has(sourceId)) {
      continue;
    }

    seen.add(sourceId);
    const label = decodeHtml(match[2]);

    chapters.push({
      source: "weebcentral",
      sourceId,
      slug: buildWeebCentralChapterSlug(label, sourceId),
      number: label,
      label,
      title: label,
      released: relativePublishedAt(match[3]),
      pageCount: 0,
    });
  }

  return chapters;
}

const getWeebCentralFullChapterList = cache(async (seriesId: string) => {
  const html = await fetchWeebCentral(`/series/${seriesId}/full-chapter-list`, {
    noCache: true,
    timeoutMs: 120000,
  });

  return parseWeebCentralChapters(html);
});

export async function searchWeebCentralSeries(query: string, type: string) {
  const html = await fetchWeebCentral("/search/simple?location=main", {
    method: "POST",
    body: new URLSearchParams({ text: query }),
    revalidate: 300,
    headers: {
      "HX-Request": "true",
    },
  });

  return parseWeebCentralSearchResults(html, type).slice(0, 8);
}

export async function getWeebCentralSeriesById(id: string, slugHint?: string) {
  const html = await fetchWeebCentral(`/series/${id}/${slugHint || ""}`, {
    revalidate: 900,
  });

  const title = decodeHtml(html.match(/<meta property="og:title" content="([^"]+) \| Weeb Central">/i)?.[1] || html.match(/<title>([^<]+) \| Weeb Central<\/title>/i)?.[1] || "Untitled");
  const author = parseSeriesField(html, "Author\(s\)") || "Unknown author";
  const typeValue = parseSeriesField(html, "Type") || "Manga";
  const statusValue = parseSeriesField(html, "Status") || "Ongoing";
  const released = parseSeriesField(html, "Released");
  const description = parseSeriesDescription(html);
  const tags = parseSeriesTags(html);
  const coverImage = html.match(/<meta property="og:image" content="([^"]+)"/i)?.[1];
  let chapters: ChapterEntry[];

  try {
    chapters = await getWeebCentralFullChapterList(id);
  } catch {
    chapters = parseWeebCentralChapters(html);
  }

  return {
    source: "weebcentral",
    sourceId: id,
    slug: buildWeebCentralSeriesSlug(title, id),
    title,
    altTitle: "Live WeebCentral import",
    author,
    year: Number.parseInt(released, 10) || new Date().getFullYear(),
    type: mapType(typeValue),
    status: mapStatus(statusValue),
    accent: inferAccent(id),
    seal: "WeebCentral",
    kicker: tags[0] || "Scraped catalog",
    description,
    pitch: "Scraped live from WeebCentral for broader chapter coverage beyond the MangaDex-only MVP source.",
    tags: tags.length ? tags : ["WeebCentral"],
    readingDirection: mapType(typeValue) === "Manhwa" ? "LTR" : "RTL",
    coverImage: coverImage ? buildWeebCentralImageProxy(coverImage) : undefined,
    heroImage: coverImage ? buildWeebCentralImageProxy(coverImage) : undefined,
    chapters,
  } satisfies SeriesEntry;
}

export async function getWeebCentralChapterPages(chapterId: string) {
  const html = await fetchWeebCentral(`/chapters/${chapterId}/images?is_prev=False&current_page=1&reading_style=long_strip`, {
    revalidate: 300,
  });

  return Array.from(html.matchAll(/<img\s+src="([^"]+)"[\s\S]*?alt="Page\s+([0-9]+)"/gi)).map((match) => buildWeebCentralImageProxy(match[1]));
}
