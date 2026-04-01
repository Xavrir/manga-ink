import { and, asc, desc, eq, ilike, or } from "drizzle-orm";

import { getDb } from "@/db/client";
import { chapters, series, seriesSources } from "@/db/schema";
import type { ChapterEntry, SeriesEntry } from "@/lib/catalog";

const SOURCE_PRIORITY = {
  xbato: 120,
  weebcentral: 100,
  mangadex: 50,
  mock: 10,
} as const;

const CHAPTER_SOURCE_PRIORITY = {
  weebcentral: 100,
  mangadex: 50,
  xbato: 10,
  mock: 0,
} as const;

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

function normalizeIdentityKey(value: string) {
  return slugify(value || "untitled");
}

function createId(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

function chunk<T>(items: T[], size: number) {
  const chunks: T[][] = [];

  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }

  return chunks;
}

function getSourcePriority(source: SeriesEntry["source"] | ChapterEntry["source"]) {
  if (!source) {
    return 0;
  }

  return SOURCE_PRIORITY[source] ?? 0;
}

function getChapterSourcePriority(source: SeriesEntry["source"] | ChapterEntry["source"]) {
  if (!source) {
    return 0;
  }

  return CHAPTER_SOURCE_PRIORITY[source] ?? 0;
}

type StoredSeriesRow = typeof series.$inferSelect;
type StoredChapterRow = typeof chapters.$inferSelect;

function mapStoredChapter(row: StoredChapterRow): ChapterEntry {
  return {
    source: row.source as ChapterEntry["source"],
    sourceId: row.sourceId,
    slug: row.slug,
    number: row.number,
    label: row.label,
    title: row.title,
    released: row.releasedText,
    pageCount: row.pageCount,
  };
}

function mapStoredSeries(row: StoredSeriesRow, chapterRows: StoredChapterRow[]): SeriesEntry {
  return {
    source: row.primarySource as SeriesEntry["source"],
    slug: row.slug,
    title: row.title,
    altTitle: row.altTitle,
    author: row.author,
    year: row.year ?? new Date().getFullYear(),
    type: row.type as SeriesEntry["type"],
    status: row.status as SeriesEntry["status"],
    accent: row.accent as SeriesEntry["accent"],
    seal: row.seal,
    kicker: row.kicker,
    description: row.description,
    pitch: row.pitch,
    tags: row.tags,
    readingDirection: row.readingDirection as SeriesEntry["readingDirection"],
    coverImage: row.coverImage ?? undefined,
    heroImage: row.heroImage ?? undefined,
    chapters: chapterRows.map(mapStoredChapter),
  };
}

async function getStoredSeriesRowBySlug(slug: string) {
  const db = getDb();

  if (!db) {
    return undefined;
  }

  const directSeries = await db.query.series.findFirst({ where: eq(series.slug, slug) });

  if (directSeries) {
    return directSeries;
  }

  const mapping = await db.query.seriesSources.findFirst({
    where: eq(seriesSources.sourceSlug, slug),
    with: { series: true },
  });

  return mapping?.series;
}

async function getChaptersForSeries(seriesId: string, preferredSource: string) {
  const db = getDb();

  if (!db) {
    return [];
  }

  const allRows = await db
    .select()
    .from(chapters)
    .where(eq(chapters.seriesId, seriesId))
    .orderBy(asc(chapters.sortOrder));

  if (!allRows.length) {
    return [];
  }

  const bySource = new Map<string, StoredChapterRow[]>();

  for (const row of allRows) {
    const group = bySource.get(row.source) ?? [];
    group.push(row);
    bySource.set(row.source, group);
  }

  const readableSource = [...bySource.keys()].sort((left, right) => getChapterSourcePriority(right as ChapterEntry["source"]) - getChapterSourcePriority(left as ChapterEntry["source"]))[0];

  if (readableSource) {
    return bySource.get(readableSource) ?? [];
  }

  return bySource.get(preferredSource) ?? allRows;
}

async function hydrateSeries(row: StoredSeriesRow) {
  const chapterRows = await getChaptersForSeries(row.id, row.primarySource);
  return mapStoredSeries(row, chapterRows);
}

export async function searchStoredSeries(query: string, type: string) {
  const db = getDb();

  if (!db) {
    return [];
  }

  const queryFilter = query.trim()
    ? or(ilike(series.title, `%${query.trim()}%`), ilike(series.altTitle, `%${query.trim()}%`), ilike(series.author, `%${query.trim()}%`))
    : undefined;
  const typeFilter = type !== "all" ? eq(series.type, type) : undefined;

  const rows = await db
    .select()
    .from(series)
    .where(queryFilter && typeFilter ? and(queryFilter, typeFilter) : queryFilter ?? typeFilter)
    .orderBy(desc(series.updatedAt))
    .limit(24);

  const results: SeriesEntry[] = [];

  for (const row of rows) {
    const chapterRows = await getChaptersForSeries(row.id, row.primarySource);
    results.push(mapStoredSeries(row, chapterRows.slice(0, 1)));
  }

  return results;
}

export async function getStoredSeriesBySlug(slug: string) {
  const row = await getStoredSeriesRowBySlug(slug);
  return row ? hydrateSeries(row) : undefined;
}

export async function getStoredSeriesBySource(source: string, sourceId: string) {
  const db = getDb();

  if (!db) {
    return undefined;
  }

  const mapping = await db.query.seriesSources.findFirst({
    where: and(eq(seriesSources.source, source), eq(seriesSources.sourceId, sourceId)),
    with: { series: true },
  });

  return mapping?.series ? hydrateSeries(mapping.series) : undefined;
}

export async function persistSeriesEntry(entry: SeriesEntry) {
  const db = getDb();

  if (!db || !entry.source || entry.source === "mock") {
    return null;
  }

  const sourceId = entry.sourceId || entry.slug;
  const sourcePriority = getSourcePriority(entry.source);
  const identityKey = normalizeIdentityKey(entry.title);
  const now = new Date();

  const existingMapping = await db.query.seriesSources.findFirst({
    where: and(eq(seriesSources.source, entry.source), eq(seriesSources.sourceId, sourceId)),
    with: { series: true },
  });

  const existingSeries = existingMapping?.series ?? (await db.query.series.findFirst({ where: eq(series.identityKey, identityKey) })) ?? null;
  const currentPriority = getSourcePriority(existingSeries?.primarySource as SeriesEntry["source"] | undefined);
  const incomingIsPrimary = !existingSeries || sourcePriority >= currentPriority;
  const seriesId = existingSeries?.id ?? createId("series");

  const baseSeriesPayload = {
    slug: incomingIsPrimary ? entry.slug : existingSeries?.slug ?? entry.slug,
    identityKey,
    title: incomingIsPrimary ? entry.title : existingSeries?.title ?? entry.title,
    altTitle: incomingIsPrimary ? entry.altTitle : existingSeries?.altTitle ?? entry.altTitle,
    author: incomingIsPrimary ? entry.author : existingSeries?.author ?? entry.author,
    year: incomingIsPrimary ? entry.year : existingSeries?.year ?? entry.year,
    type: incomingIsPrimary ? entry.type : existingSeries?.type ?? entry.type,
    status: incomingIsPrimary ? entry.status : existingSeries?.status ?? entry.status,
    accent: incomingIsPrimary ? entry.accent : (existingSeries?.accent as SeriesEntry["accent"]) ?? entry.accent,
    seal: incomingIsPrimary ? entry.seal : existingSeries?.seal ?? entry.seal,
    kicker: incomingIsPrimary ? entry.kicker : existingSeries?.kicker ?? entry.kicker,
    description: incomingIsPrimary ? entry.description : existingSeries?.description ?? entry.description,
    pitch: incomingIsPrimary ? entry.pitch : existingSeries?.pitch ?? entry.pitch,
    tags: incomingIsPrimary ? entry.tags : existingSeries?.tags ?? entry.tags,
    readingDirection: incomingIsPrimary ? entry.readingDirection : existingSeries?.readingDirection ?? entry.readingDirection,
    coverImage: incomingIsPrimary ? entry.coverImage ?? null : existingSeries?.coverImage ?? entry.coverImage ?? null,
    heroImage: incomingIsPrimary ? entry.heroImage ?? null : existingSeries?.heroImage ?? entry.heroImage ?? null,
    primarySource: incomingIsPrimary ? entry.source : existingSeries?.primarySource ?? entry.source,
    updatedAt: now,
    lastSyncedAt: now,
  };

  if (existingSeries) {
    await db.update(series).set(baseSeriesPayload).where(eq(series.id, seriesId));
  } else {
    await db.insert(series).values({
      id: seriesId,
      ...baseSeriesPayload,
      createdAt: now,
    });
  }

  if (incomingIsPrimary) {
    await db.update(seriesSources).set({ isPrimary: false, updatedAt: now }).where(eq(seriesSources.seriesId, seriesId));
  }

  await db
    .insert(seriesSources)
    .values({
      id: existingMapping?.id ?? createId("series_source"),
      seriesId,
      source: entry.source,
      sourceId,
      sourceSlug: entry.slug,
      sourceTitle: entry.title,
      canonicalUrl: null,
      sourcePriority,
      isPrimary: incomingIsPrimary,
      createdAt: existingMapping?.createdAt ?? now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [seriesSources.source, seriesSources.sourceId],
      set: {
        seriesId,
        sourceSlug: entry.slug,
        sourceTitle: entry.title,
        sourcePriority,
        isPrimary: incomingIsPrimary,
        updatedAt: now,
      },
    });

  await db.delete(chapters).where(and(eq(chapters.seriesId, seriesId), eq(chapters.source, entry.source)));

  const chapterRows = entry.chapters.map((chapter, index) => {
    const chapterSource = (chapter.source ?? entry.source) as string;

    return {
      id: createId("chapter"),
      seriesId,
      source: chapterSource,
      sourceId: chapter.sourceId || chapter.slug,
      slug: chapter.slug,
      number: chapter.number,
      label: chapter.label,
      title: chapter.title,
      releasedText: chapter.released,
      pageCount: chapter.pageCount,
      sortOrder: index,
      createdAt: now,
      updatedAt: now,
    };
  });

  for (const batch of chunk(chapterRows, 200)) {
    if (batch.length) {
      await db.insert(chapters).values(batch);
    }
  }

  return getStoredSeriesBySource(entry.source, sourceId);
}
