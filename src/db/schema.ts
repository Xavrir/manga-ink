import { relations, sql } from "drizzle-orm";
import { boolean, index, integer, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const series = pgTable(
  "series",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    identityKey: text("identity_key").notNull().unique(),
    title: text("title").notNull(),
    altTitle: text("alt_title").notNull().default(""),
    author: text("author").notNull().default(""),
    year: integer("year"),
    type: text("type").notNull(),
    status: text("status").notNull(),
    accent: text("accent").notNull(),
    seal: text("seal").notNull(),
    kicker: text("kicker").notNull(),
    description: text("description").notNull(),
    pitch: text("pitch").notNull(),
    tags: text("tags").array().notNull().default(sql`ARRAY[]::text[]`),
    readingDirection: text("reading_direction").notNull(),
    coverImage: text("cover_image"),
    heroImage: text("hero_image"),
    primarySource: text("primary_source").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
  },
  (table) => [index("series_identity_idx").on(table.identityKey)],
);

export const seriesSources = pgTable(
  "series_sources",
  {
    id: text("id").primaryKey(),
    seriesId: text("series_id").notNull().references(() => series.id, { onDelete: "cascade" }),
    source: text("source").notNull(),
    sourceId: text("source_id").notNull(),
    sourceSlug: text("source_slug").notNull(),
    sourceTitle: text("source_title").notNull(),
    canonicalUrl: text("canonical_url"),
    sourcePriority: integer("source_priority").notNull(),
    isPrimary: boolean("is_primary").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("series_sources_source_id_idx").on(table.source, table.sourceId),
    uniqueIndex("series_sources_source_slug_idx").on(table.sourceSlug),
    index("series_sources_series_idx").on(table.seriesId),
  ],
);

export const chapters = pgTable(
  "chapters",
  {
    id: text("id").primaryKey(),
    seriesId: text("series_id").notNull().references(() => series.id, { onDelete: "cascade" }),
    source: text("source").notNull(),
    sourceId: text("source_id").notNull(),
    slug: text("slug").notNull().unique(),
    number: text("number").notNull(),
    label: text("label").notNull(),
    title: text("title").notNull(),
    releasedText: text("released_text").notNull(),
    pageCount: integer("page_count").notNull().default(0),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("chapters_source_id_idx").on(table.source, table.sourceId),
    index("chapters_series_source_idx").on(table.seriesId, table.source, table.sortOrder),
  ],
);

export const seriesRelations = relations(series, ({ many }) => ({
  sources: many(seriesSources),
  chapters: many(chapters),
}));

export const seriesSourcesRelations = relations(seriesSources, ({ one }) => ({
  series: one(series, {
    fields: [seriesSources.seriesId],
    references: [series.id],
  }),
}));

export const chaptersRelations = relations(chapters, ({ one }) => ({
  series: one(series, {
    fields: [chapters.seriesId],
    references: [series.id],
  }),
}));
