/* eslint-disable @next/next/no-img-element */

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdSlot } from "@/components/ad-slot";
import { ChapterList } from "@/components/chapter-list";
import { BookmarkIcon, PlayIcon } from "@/components/ui-icons";
import { getSeriesArtwork } from "@/lib/artwork";
import { buildReaderHref, getLatestChapter } from "@/lib/catalog";
import { getStaticSeriesParams, resolveSeriesBySlug } from "@/lib/content";
import { siteConfig } from "@/lib/site";

export const revalidate = 3600;

type SeriesPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getStaticSeriesParams();
}

export async function generateMetadata({ params }: SeriesPageProps): Promise<Metadata> {
  const { slug } = await params;
  const series = await resolveSeriesBySlug(slug);

  if (!series) {
    return { title: "Series not found" };
  }

  return {
    title: series.title,
    description: series.description,
    alternates: {
      canonical: `/series/${series.slug}`,
    },
    keywords: series.tags,
    openGraph: {
      title: `${series.title} | ${siteConfig.name}`,
      description: series.description,
      url: `/series/${series.slug}`,
      images: [getSeriesArtwork(series).cover],
    },
    twitter: {
      title: `${series.title} | ${siteConfig.name}`,
      description: series.description,
      images: [getSeriesArtwork(series).cover],
    },
  };
}

export default async function SeriesPage({ params }: SeriesPageProps) {
  const { slug } = await params;
  const series = await resolveSeriesBySlug(slug);

  if (!series) {
    notFound();
  }

  const artwork = getSeriesArtwork(series);
  const latestChapter = getLatestChapter(series);
  const hasChapters = series.chapters.length > 0;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BookSeries",
    name: series.title,
    alternateName: series.altTitle,
    description: series.description,
    author: [{ "@type": "Person", name: series.author }],
    genre: series.tags,
    image: [artwork.cover],
    url: `${siteConfig.url}/series/${series.slug}`,
    inLanguage: "ja",
    numberOfItems: series.chapters.length,
  };

  return (
    <div className="mx-auto max-w-screen-2xl px-4 pb-16 pt-24 sm:px-8 lg:px-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <section className="mb-24 grid items-start gap-12 md:grid-cols-12">
        <div className="md:col-span-4 lg:col-span-3">
          <div className="group relative overflow-hidden rounded-[0.8rem] border border-[rgba(72,72,70,0.16)] shadow-2xl">
            <img src={artwork.cover} alt={series.title} className="aspect-[2/3] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--background)]/60 to-transparent" />
          </div>

          <div className="mt-8 flex flex-col gap-4">
            {latestChapter ? (
              <Link
                href={buildReaderHref(series.slug, latestChapter.slug)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-6 py-4 font-bold text-[#191a18] transition hover:opacity-90"
              >
                <PlayIcon className="h-4 w-4" />
                Start reading
              </Link>
            ) : (
              <div className="flex w-full items-center justify-center gap-2 rounded-lg border border-[rgba(72,72,70,0.22)] bg-[var(--surface-low)] px-6 py-4 text-sm font-bold text-[var(--paper-muted)]">
                Chapters unavailable
              </div>
            )}
            <Link
              href="/library"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[rgba(72,72,70,0.22)] px-6 py-4 font-bold text-[var(--primary)] transition hover:bg-[rgba(143,163,130,0.06)]"
            >
              <BookmarkIcon className="h-4 w-4" />
              Bookmark
            </Link>
          </div>
        </div>

        <div className="md:col-span-8 lg:col-span-9">
          <div className="flex flex-col gap-6">
            <nav className="flex gap-2 text-xs uppercase tracking-[0.28em] text-[var(--paper-muted)]">
              <span>Library</span>
              <span>/</span>
              <span>{series.tags[0]}</span>
              <span>/</span>
              <span className="text-[var(--primary)]">{series.title}</span>
            </nav>

            <h1 className="font-display text-5xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-6xl lg:text-7xl">
              {series.title}
            </h1>

            <div className="flex flex-wrap items-center gap-6 text-sm text-[var(--ink-soft)]">
              <div className="flex items-center gap-2">
                <span className="text-[var(--primary)]">Author</span>
                <span>{series.author}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[var(--primary)]">Year</span>
                <span>{series.year}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[var(--primary)]">Type</span>
                <span>{series.type}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[var(--primary)]">Status</span>
                <span>{series.status}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {series.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-[rgba(72,72,70,0.2)] bg-[var(--surface)] px-3 py-1 text-xs text-[var(--paper-muted)]">
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-6 max-w-3xl">
              <h3 className="mb-4 font-display text-xl italic text-[var(--foreground)]">Synopsis</h3>
              <p className="text-lg leading-relaxed text-[var(--ink-soft)]">{series.description}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="mb-8 flex items-center justify-between gap-4">
            <h2 className="font-display text-3xl text-[var(--foreground)]">Chapter list</h2>
            <p className="text-xs uppercase tracking-[0.28em] text-[var(--paper-muted)]">{series.chapters.length} entries</p>
          </div>
          <ChapterList series={series} />
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-[0.8rem] border border-[rgba(72,72,70,0.18)] bg-[var(--surface)] p-6">
            <p className="text-xs uppercase tracking-[0.28em] text-[var(--paper-muted)]">Editor&apos;s note</p>
            <p className="mt-4 text-base leading-7 text-[var(--ink-soft)]">{series.pitch}</p>
          </div>

          <div className="rounded-[0.8rem] border border-[rgba(72,72,70,0.18)] bg-[var(--surface-low)] p-6">
            <p className="text-xs uppercase tracking-[0.28em] text-[var(--paper-muted)]">Reading setup</p>
            <dl className="mt-5 space-y-4 text-sm text-[var(--ink-soft)]">
              <div className="flex items-center justify-between gap-4">
                <dt>Direction</dt>
                <dd className="text-[var(--foreground)]">{series.readingDirection}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt>Latest</dt>
                <dd className="text-[var(--foreground)]">{latestChapter?.label ?? "Pending sync"}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt>Release</dt>
                <dd className="text-[var(--foreground)]">{latestChapter?.released ?? "Not available"}</dd>
              </div>
            </dl>
          </div>

          {!hasChapters ? (
            <div className="rounded-[0.8rem] border border-[rgba(72,72,70,0.18)] bg-[var(--surface)] p-6 text-sm leading-7 text-[var(--ink-soft)]">
              MangaDex returned the series metadata, but no readable English chapters were available for this entry yet.
            </div>
          ) : null}

          <AdSlot label="Series room sponsor" placement="series-sidebar" size="300x600 / responsive" compact />
        </aside>
      </section>
    </div>
  );
}
