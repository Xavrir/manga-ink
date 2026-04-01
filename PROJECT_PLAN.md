# Inkmori Project Plan

This document captures the current product, technical, design, monetization, and execution plan for `manga-ink`.

## Current Status Snapshot

### Implemented now

- Stitch-based dark editorial UI has replaced the earlier light paper prototype.
- Homepage, search, series detail, library/history, and reader routes exist in the App Router.
- Reader preferences are stored locally.
- Guest reading history is stored locally and surfaced in the library/homepage.
- Random discovery route exists.
- Ads placeholders/integration points now exist on homepage, search, series, and reader surfaces.
- Basic SEO foundation exists: sitemap, robots, canonical metadata, Open Graph/Twitter metadata, and series JSON-LD.
- Search can now query MangaDex live on the server.
- Dynamic series routes can now resolve live MangaDex series using slug+UUID paths.
- Dynamic reader routes can now resolve live MangaDex chapter pages through a safe image proxy route.
- Search can now also surface live WeebCentral quick-search results.
- Dynamic series routes can now resolve live WeebCentral series via slug+source ID paths.
- Dynamic reader routes can now resolve live WeebCentral chapter pages via the chapter images endpoint.
- Xbato is now integrated as the primary catalog scrape source for search, series metadata, and sitemap-backed chapter catalogs.
- Drizzle ORM + PostgreSQL schema, client, repositories, and initial SQL migration are scaffolded.
- Local PostgreSQL is now running in Docker, the initial migration is applied, and DB-backed backfill is working.
- Content resolution is now DB-first when `DATABASE_URL` is configured, with live scrape-and-persist fallback.

### Still left for MVP

- Expand the initial local PostgreSQL backfill beyond the first seeded Xbato series.
- Replace the remaining mock homepage/catalog shelves with a PostgreSQL-backed content model.
- Add real bookmark persistence instead of presentation-only library/bookmark UI.
- Replace placeholder ad integrations with real network code and slot IDs.
- Replace example domain metadata with the real production domain.
- Add proper ingestion/storage/sync jobs instead of request-time live fetching only.
- Harden Xbato and WeebCentral scraping for selector drift, retries, and persistent source health checks.
- Solve Xbato chapter image delivery (currently blocked by Cloudflare on the image CDN, so readable chapter sources still prefer WeebCentral/MangaDex when available).

## 1. Product Summary

Inkmori is a manga reading website inspired by the usability of sites like Weeb Central, but with a more distinctive, premium editorial identity.

Core idea:

- Browsing feels like walking through a quiet reading room, not a generic content farm.
- Reading feels fast, focused, and immersive.
- The initial business model is ads, not subscriptions.
- The long-term architecture supports content aggregation from external sources, starting with MangaDex.

## 2. Product Goals

### Primary goals

- Let users discover manga quickly.
- Let users read chapters with minimal friction.
- Build a catalog/search experience that is SEO-friendly.
- Keep infrastructure cheap enough for an early-stage solo project.
- Create a frontend identity that is memorable and non-generic.

### Initial scope choice

- Start with an MVP first.
- Target commercial scale eventually.
- Use Next.js + TypeScript.
- Use PostgreSQL.
- Start with external aggregation rather than manual uploads.

## 3. MVP Scope

### In scope

- Homepage
- Search page with filters
- Series detail page
- Chapter reader
- Random/discovery capability
- Responsive design
- Reading preferences stored locally
- Guest reading history stored locally
- Ads-based monetization setup
- SEO basics

### Out of scope for the first release

- Comments
- User accounts/auth
- Subscriptions/follows
- Notifications
- Community/chat
- Recommendation engine beyond basic curated sections
- Multi-source conflict resolution complexity
- Downloading chapters

## 4. Revised MVP Cuts

After review, the MVP should be narrower than the original broad plan.

### Keep now

- MangaDex as the first source
- Homepage / Search / Series / Reader
- Long strip reader
- Single-page reader
- SSG/ISR for browse pages
- Dark immersive reader route
- Basic search/filtering
- Ads placeholders/integration points

### Defer

- Double-page mode
- Weekly discover-new worker
- Materialized ranking views
- Redis caching for search results
- Multi-source priority resolution system
- Full auth stack

## 5. User Experience Plan

### Homepage

- Featured manga hero
- Hot updates list
- Curated catalog shelves
- Distinct editorial framing instead of a generic dashboard

### Search

- Fast text search
- Type filters
- Tag/category browsing
- Simple but high-intent interface

### Series page

- Cover hero
- Metadata
- Description
- Chapter list
- Clear entry into reader

### Reader

- Long strip as the default
- Single-page mode later in MVP
- Minimal chrome
- Auto-hiding nav in later iterations
- Deep-black reading environment
- Preferences for reading direction and image fit later

## 6. Design Direction

## Editorial Nocturne

Current chosen visual direction:

- Stitch-based premium dark editorial UI
- Newsreader + Manrope typography pairing
- Sage accent (`#8FA382`) with warm cream foregrounds
- Cinematic cover-led surfaces instead of flat content grids
- Fixed translucent header, restrained chrome, and image-forward cards
- Deep immersive reader with floating controls and a refinement drawer

### Earlier direction that informed the first prototype

- Traditional Japanese ink wash inspiration
- Warm paper background instead of pure white
- Deep ink-charcoal instead of pure black
- Vermillion red used sparingly like a seal stamp
- Sharp edges and print-like framing rather than soft SaaS cards
- Editorial layout and tactile texture rather than generic app chrome

### Visual principles

- Avoid generic dark-mode manga-site tropes
- Avoid purple gradients and generic UI kits
- Use strong typography and negative space
- Use image desaturation/reveal to unify noisy cover art
- Keep the reader route visually austere so the manga art dominates

### Current implementation choices

- `Newsreader` for display typography
- `Manrope` for interface/body text
- Dark editorial token system in `globals.css`
- Stitch-inspired hero/cover composition with reusable artwork mapping
- Shared ad-slot placeholder components that fit the premium UI instead of banner-like clutter

## 7. Frontend Architecture

### Framework

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS v4

### Route strategy

- `/` homepage: ISR, 15 minute revalidation
- `/search`: server-rendered query page with short revalidation window
- `/series/[slug]`: SSG + ISR
- `/read/[slug]/[chapter]`: dynamic server-rendered shell with immersive reader UI

### Current frontend file structure

- `src/app/(browse)/page.tsx` - homepage
- `src/app/(browse)/search/page.tsx` - search page
- `src/app/(browse)/series/[slug]/page.tsx` - series page
- `src/app/read/[slug]/[chapter]/page.tsx` - reader route
- `src/components/*` - reusable UI components
- `src/lib/catalog.ts` - temporary mock content layer

## 8. Rendering Strategy

This was identified as an important architectural decision and is now explicit.

### Homepage

- ISR
- Good for SEO and low server cost

### Series pages

- ISR with later support for on-demand revalidation
- These are the main SEO pages

### Search

- Server-rendered with short cache/revalidation
- Query-dependent page, not ideal for static generation

### Reader

- Thin server-rendered shell
- Content image loading should be client-focused and performance-oriented
- Do not SSR dozens of chapter images directly

## 9. Data Model Plan

The original schema has been revised based on architectural review.

### Core entities

- `series`
- `tags`
- `series_tags`
- `authors`
- `series_authors`
- `chapters`
- `source_mappings`
- `chapter_source_mappings`

### Important revisions

- Do not use `FLOAT` for chapter numbers.
- Use `NUMERIC(8,2)` or another exact numeric representation.
- Consider keeping chapter pages as `JSONB` on the chapter row because the common access pattern is “load all pages for this chapter”.
- Do not keep `view_count` as a hot-updated column on `series`.
- Use Redis counters and periodic flushes instead.

### Proposed key fields

#### `series`

- `id`
- `slug`
- `title`
- `alt_titles`
- `description`
- `cover_url`
- `type`
- `status`
- `released_year`
- `adult`
- `official`
- `anime`
- `reading_direction`
- `subscriber_count` (derived or periodically updated)
- timestamps

#### `chapters`

- `id`
- `series_id`
- `number` (exact numeric)
- `title`
- `released_at`
- `page_count`
- `pages` (`JSONB`, candidate approach)

## 10. Search Plan

### Initial approach

- PostgreSQL full-text search
- `tsvector`
- fuzzy matching

### Review-based improvements

- Use a simple dictionary for romanized titles
- Consider `pg_bigm` over `pg_trgm` later for better CJK matching
- Do not over-cache search in Redis early; measure first

### Filters

- Type
- Status
- Tags
- Adult/official/anime flags later

### Sorting

- Relevance
- Popularity
- Alphabetical
- Recently updated

## 11. Content Aggregation Plan

### Source strategy

- Start with MangaDex only
- Add scraper sources only after the first content pipeline is stable

### Why MangaDex first

- Public API
- Clean initial integration
- Good enough for MVP discovery and architecture validation

### Adapter pattern

Long-term each source should implement a common contract:

- search series
- get series detail
- get chapters
- get chapter pages

But for MVP, the system should not be over-abstracted before a second source exists.

## 12. Image Delivery Plan

The original plan routed image proxying through the app server. This was revised.

### Recommended architecture

- Browser -> Cloudflare CDN -> Cloudflare Worker -> R2 / upstream source

### Why

- Keeps image traffic off the Next.js server
- Better cache behavior
- Lower app server load
- Easier image transforms later

### Worker responsibilities

- Validate source domains against an allowlist
- Block private IPs and open-proxy abuse
- Fetch upstream image with source-specific headers when needed
- Cache in R2
- Later: resize and convert to WebP/AVIF

## 13. Background Jobs Plan

### Original idea

- BullMQ workers for updates, rankings, image cache warming, full syncs, and discovery

### Revised plan

- Keep background job support, but stay minimal early
- A simpler cron + targeted worker setup is acceptable for MVP
- Add queue complexity only where retries and failure visibility matter

### First jobs to implement

- Initial content import from MangaDex
- Scheduled “check for new chapters” sync
- Metadata refresh for tracked series

### Operational requirements

- Per-source health tracking
- Last success timestamp
- Error rate tracking
- Circuit breakers for failing sources

## 14. Reader Component Plan

### Phase 1

- Long strip reader
- Dark reader environment
- Minimal UI chrome
- Page grouping/loading strategy

### Phase 2

- Single page mode
- Reading direction settings
- Image fit controls
- Keyboard navigation
- Next chapter preloading

### Deferred

- Double page mode

## 15. Authentication Plan (Deferred Phase 2)

### Selected direction

- Email/password
- Google OAuth
- Discord OAuth

### Original library choice

- Auth.js v5

### Review note

- Credentials-based auth needs additional brute-force protection and session design care
- If using Auth.js, prefer stronger safeguards and reconsider JWT-only sessions when real auth work starts

### MVP decision

- Do not build auth yet
- Use guest reading state first

## 16. Monetization Plan

### Revenue model

- Ads only for now
- No subscriptions in the early phase

### Likely networks

- HilltopAds
- PurpleAds

### Reason

- AdSense is unlikely to approve manga aggregation traffic/content

### Ad placement strategy

- Homepage top/mid placements
- Series page placements
- Reader placements between content sections / end-of-chapter
- Keep ad density moderate

### Guiding principle

- Monetize without making the product feel disposable

## 17. Infrastructure Plan

### Initial stack

- Next.js app
- PostgreSQL
- Redis
- Cloudflare CDN
- Cloudflare Worker
- Cloudflare R2

### Hosting note

The original hosting plan considered Hetzner, but review flagged legal/jurisdiction risk.

### Revised infrastructure concerns

- Be deliberate about hosting jurisdiction
- Avoid tightly coupling everything to one legal/operational surface
- Keep a fast takedown/removal workflow ready

### Deployment style

- Self-hosted Node deployment
- Docker Compose acceptable for initial deployment
- Add memory limits per container
- Add PgBouncer if Postgres connection behavior becomes noisy

## 18. Security Plan

### Known risks

- SSRF/open proxy via image endpoint
- Stored XSS via scraped descriptions/content
- scraper abuse and bot traffic
- brute force attacks if auth is added later

### Required mitigations

- Domain allowlist for image proxy
- Block local/private addresses
- Sanitize all scraped strings on ingestion
- Rate limit search/auth/image endpoints as needed
- Use Cloudflare protections at the edge

## 19. SEO Plan

SEO was originally under-specified and is now explicitly part of the plan.

### Must-have items

- Sitemap generation
- Robots rules
- Canonical URLs
- metadata per series
- OG/Twitter cards
- structured data later

### Why it matters

- This is a content/reader product
- Organic traffic is the main growth path
- Series pages are critical SEO assets

## 20. Legal and Operational Risk

This is the largest non-technical risk.

### Key reality

- A commercial manga aggregation site has major copyright and platform-risk exposure.

### Operational needs before scale

- Takedown workflow
- Abuse contact
- Ability to remove content quickly
- Hosting and registrar contingency planning
- Jurisdiction awareness
- Personal liability separation if the project becomes real

### Practical stance

- Treat legal risk as a first-class product constraint, not a footnote

## 21. Observability Plan

### Add early

- Sentry for application errors
- Structured logging (for example, `pino`)
- Build/deploy verification

### Add as backend grows

- scraper health dashboard
- job monitoring
- query performance visibility
- slow-query logging for Postgres
- storage and cache growth monitoring

## 22. Development Timeline (Revised)

### More realistic estimate

- 6 to 8 weeks for a narrow, serious MVP

### Suggested order

1. Frontend shell and design system
2. Database schema
3. MangaDex integration
4. Search/catalog data plumbing
5. Series page backed by real data
6. Reader backed by real chapter/page data
7. Image worker + R2
8. Basic sync jobs
9. Ads integration
10. SEO and deployment hardening

## 23. Current Build Status

Already implemented in this repo:

- Sumi-e browse shell
- Homepage
- Search page
- Series page
- Reader shell/prototype
- metadata base setup
- robots + sitemap
- mock catalog content layer

Verified:

- `npm run lint`
- `npm run build`

## 24. Immediate Next Steps

### Best next path

1. Backfill a larger Xbato + WeebCentral catalog into PostgreSQL so homepage/search can stop relying on on-demand scraping.
2. Move homepage and curated shelves off the mock catalog into the real data layer.
3. Solve Xbato chapter image extraction or browser-backed ingest so Xbato can be primary for reader pages too.
4. Implement the Cloudflare Worker image pipeline.
5. Replace placeholder bookmark state and ad slots with production-ready integrations.

## 25. File Ownership / Living Document Note

This file is intended to stay current as the project evolves.

Recommended update moments:

- when the architecture changes
- when a new source is added
- when auth is started
- when monetization changes
- when legal/hosting decisions change
