CREATE TABLE "chapters" (
	"id" text PRIMARY KEY NOT NULL,
	"series_id" text NOT NULL,
	"source" text NOT NULL,
	"source_id" text NOT NULL,
	"slug" text NOT NULL,
	"number" text NOT NULL,
	"label" text NOT NULL,
	"title" text NOT NULL,
	"released_text" text NOT NULL,
	"page_count" integer DEFAULT 0 NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chapters_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "series" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"identity_key" text NOT NULL,
	"title" text NOT NULL,
	"alt_title" text DEFAULT '' NOT NULL,
	"author" text DEFAULT '' NOT NULL,
	"year" integer,
	"type" text NOT NULL,
	"status" text NOT NULL,
	"accent" text NOT NULL,
	"seal" text NOT NULL,
	"kicker" text NOT NULL,
	"description" text NOT NULL,
	"pitch" text NOT NULL,
	"tags" text[] DEFAULT ARRAY[]::text[] NOT NULL,
	"reading_direction" text NOT NULL,
	"cover_image" text,
	"hero_image" text,
	"primary_source" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_synced_at" timestamp with time zone,
	CONSTRAINT "series_slug_unique" UNIQUE("slug"),
	CONSTRAINT "series_identity_key_unique" UNIQUE("identity_key")
);
--> statement-breakpoint
CREATE TABLE "series_sources" (
	"id" text PRIMARY KEY NOT NULL,
	"series_id" text NOT NULL,
	"source" text NOT NULL,
	"source_id" text NOT NULL,
	"source_slug" text NOT NULL,
	"source_title" text NOT NULL,
	"canonical_url" text,
	"source_priority" integer NOT NULL,
	"is_primary" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "chapters" ADD CONSTRAINT "chapters_series_id_series_id_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "series_sources" ADD CONSTRAINT "series_sources_series_id_series_id_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "chapters_source_id_idx" ON "chapters" USING btree ("source","source_id");--> statement-breakpoint
CREATE INDEX "chapters_series_source_idx" ON "chapters" USING btree ("series_id","source","sort_order");--> statement-breakpoint
CREATE INDEX "series_identity_idx" ON "series" USING btree ("identity_key");--> statement-breakpoint
CREATE UNIQUE INDEX "series_sources_source_id_idx" ON "series_sources" USING btree ("source","source_id");--> statement-breakpoint
CREATE UNIQUE INDEX "series_sources_source_slug_idx" ON "series_sources" USING btree ("source_slug");--> statement-breakpoint
CREATE INDEX "series_sources_series_idx" ON "series_sources" USING btree ("series_id");