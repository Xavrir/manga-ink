/* eslint-disable @next/next/no-img-element */

import Link from "next/link";

import { AdSlot } from "@/components/ad-slot";
import { ContinueReading } from "@/components/continue-reading";
import { SeriesCard } from "@/components/series-card";
import { ArrowRightIcon, PlayIcon } from "@/components/ui-icons";
import { getSeriesArtwork } from "@/lib/artwork";
import { buildReaderHref, featuredSeries, getLatestChapter, latestUpdates, readingRoom, seriesCatalog } from "@/lib/catalog";

export const revalidate = 900;

export default function HomePage() {
  const featuredArtwork = getSeriesArtwork(featuredSeries);
  const editorLead = readingRoom[0];
  const editorLeadArtwork = getSeriesArtwork(editorLead);
  const sidePicks = readingRoom.slice(1, 3);

  return (
    <div className="space-y-24 pb-16">
      <section className="relative flex min-h-[36rem] items-end overflow-hidden pt-24 sm:min-h-[44rem]">
        <img
          src={featuredArtwork.hero}
          alt={featuredSeries.title}
          loading="eager"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover opacity-30 grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--background)] via-[rgba(14,14,13,0.48)] to-transparent" />

        <div className="relative z-10 max-w-4xl px-4 pb-16 sm:px-8 md:px-16 md:pb-24">
          <span className="inline-block rounded-full border border-[rgba(143,163,130,0.3)] bg-[rgba(143,163,130,0.1)] px-3 py-1 text-xs uppercase tracking-[0.3em] text-[var(--primary)]">
            Featured selection
          </span>
          <h1 className="mt-6 font-display text-5xl font-bold leading-[0.94] tracking-tight text-[var(--foreground)] sm:text-6xl lg:text-8xl">
            A quieter manga room for <span className="italic text-[var(--primary)]">late-night reading.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base font-light leading-8 text-[var(--ink-soft)] sm:text-xl">
            Inkmori takes the speed of practical reading sites and reframes it with cinematic restraint, tactile dark surfaces, and a catalog that feels curated instead of dumped.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href={buildReaderHref(featuredSeries.slug, getLatestChapter(featuredSeries).slug)}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-8 py-4 font-semibold tracking-wide text-[#191a18] transition hover:opacity-90"
            >
              <PlayIcon className="h-4 w-4" />
              Read now
            </Link>
            <Link
              href={`/series/${featuredSeries.slug}`}
              className="rounded-lg border border-[rgba(72,72,70,0.3)] px-8 py-4 font-medium text-[var(--foreground)] transition hover:bg-[var(--surface)]"
            >
              View details
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-screen-2xl px-4 sm:px-8 md:px-16">
        <div className="mb-16 flex items-baseline justify-between gap-4">
          <div>
            <h2 className="font-display text-4xl italic text-[var(--foreground)]">Editor&apos;s Picks</h2>
            <p className="mt-2 font-light text-[var(--ink-soft)]">Hand-selected narratives for the discerning reader.</p>
          </div>
          <Link href="/search" className="text-sm uppercase tracking-[0.26em] text-[var(--primary)] hover:underline underline-offset-8">
            Explore all
          </Link>
        </div>

        <div className="grid gap-8 md:grid-cols-12">
          <Link href={`/series/${editorLead.slug}`} className="group md:col-span-7">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[0.8rem] bg-[var(--surface)]">
              <img src={editorLeadArtwork.hero} alt={editorLead.title} className="h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-100" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute bottom-0 left-0 w-full p-8">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.3em] text-[var(--primary)]">{editorLead.status}</span>
                <h3 className="font-display text-3xl text-white">{editorLead.title}</h3>
              </div>
            </div>
          </Link>

          <div className="flex flex-col justify-between gap-10 py-2 md:col-span-5">
            {sidePicks.map((series) => {
              const artwork = getSeriesArtwork(series);

              return (
                <Link key={series.slug} href={`/series/${series.slug}`} className="group flex gap-6">
                  <div className="h-32 w-24 flex-shrink-0 overflow-hidden rounded-[0.6rem] bg-[var(--surface)]">
                    <img src={artwork.cover} alt={series.title} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex flex-col justify-center">
                    <h4 className="font-display text-xl text-[var(--foreground)] transition-colors group-hover:text-[var(--primary)]">
                      {series.title}
                    </h4>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--ink-soft)]">{series.description}</p>
                    <div className="mt-3 flex gap-3">
                      {series.tags.slice(0, 2).map((tag) => (
                        <span key={tag} className="rounded-full border border-[rgba(72,72,70,0.22)] px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-[var(--paper-muted)]">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[var(--surface-low)] py-24">
        <div className="mx-auto max-w-screen-2xl px-4 sm:px-8 md:px-16">
          <div className="mb-12">
            <h2 className="font-display text-3xl text-[var(--foreground)]">Trending this week</h2>
            <div className="mt-4 h-px w-24 bg-[var(--primary)]" />
          </div>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
            {seriesCatalog.slice(0, 5).map((series) => (
              <SeriesCard key={series.slug} series={series} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-screen-2xl px-4 sm:px-8 md:px-16">
        <AdSlot label="Curated discovery partner" placement="homepage-mid" size="970x250 / responsive" />
      </section>

      <section className="mx-auto max-w-screen-2xl px-4 sm:px-8 md:px-16">
        <ContinueReading />
      </section>

      <section className="mx-auto max-w-screen-2xl px-4 sm:px-8 md:px-16">
        <h2 className="mb-12 font-display text-3xl italic text-[var(--foreground)]">Latest additions</h2>
        <div className="grid h-auto gap-6 md:grid-cols-4 md:grid-rows-2 lg:h-[600px]">
          <div className="rounded-[0.8rem] border border-[rgba(72,72,70,0.18)] bg-[var(--surface-high)] p-8 md:col-span-2 md:row-span-2">
            <div className="flex h-full flex-col justify-between gap-8">
              <div>
                <span className="text-xs uppercase tracking-[0.3em] text-[var(--primary)]">New arrival</span>
                <h3 className="mt-4 font-display text-4xl text-[var(--foreground)]">{latestUpdates[0]?.series}</h3>
                <p className="mt-6 max-w-lg text-[var(--ink-soft)]">
                  A fresh issue slips into the catalog with calm, tactile framing and enough contrast to keep the art doing the heavy lifting.
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="h-20 w-20 overflow-hidden rounded-full border border-[rgba(143,163,130,0.2)]">
                  <img src={getSeriesArtwork(featuredSeries).cover} alt={featuredSeries.title} className="h-full w-full object-cover" />
                </div>
                <div>
                  <p className="font-semibold text-[var(--foreground)]">{latestUpdates[0]?.chapter}</p>
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--paper-muted)]">Updated {latestUpdates[0]?.when} ago</p>
                </div>
              </div>
            </div>
          </div>

          {latestUpdates.slice(1, 3).map((update) => (
            <div key={update.slug} className="rounded-[0.8rem] border border-[rgba(72,72,70,0.18)] bg-[var(--surface)] p-6">
              <div className="flex items-start justify-between gap-4">
                <h4 className="font-display text-xl text-[var(--foreground)]">{update.series}</h4>
                <ArrowRightIcon className="h-4 w-4 text-[var(--primary)]" />
              </div>
              <p className="mt-2 text-xs uppercase tracking-[0.24em] text-[var(--paper-muted)]">{update.chapter}</p>
              <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[var(--surface-highest)]">
                <div className="h-full w-2/3 bg-[var(--primary)]" />
              </div>
              <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-[var(--paper-muted)]">Released {update.when} ago</p>
            </div>
          ))}

          <div className="rounded-[0.8rem] border border-[rgba(143,163,130,0.15)] bg-gradient-to-br from-[rgba(143,163,130,0.12)] to-transparent p-8 md:col-span-2">
            <div className="flex h-full flex-col justify-between gap-8 md:flex-row md:items-center">
              <div>
                <h4 className="font-display text-2xl text-[var(--primary)]">Curator&apos;s manifesto</h4>
                <p className="mt-2 max-w-sm text-sm leading-7 text-[var(--ink-soft)]">
                  Every week the room rotates between immediate heat, long-tail classics, and beautifully strange work that deserves better shelving.
                </p>
              </div>
              <Link href="/search" className="rounded-lg bg-[var(--foreground)] px-6 py-3 text-xs font-bold uppercase tracking-[0.28em] text-[var(--background)] transition hover:bg-[var(--primary)]">
                Read catalog
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-2xl px-4 text-center sm:px-8">
        <h3 className="font-display text-3xl italic text-[var(--foreground)]">Lose yourself in the ink.</h3>
        <p className="mt-4 text-[var(--ink-soft)]">Join a room built for story over spectacle and art over noise.</p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 md:flex-row">
          <input
            type="email"
            placeholder="Enter your email for the weekly digest"
            className="w-full rounded-lg border border-[rgba(72,72,70,0.2)] bg-[var(--surface-low)] px-4 py-3 text-sm text-[var(--foreground)] outline-none placeholder:text-[rgba(173,171,169,0.4)] focus:border-[var(--primary)] md:w-80"
          />
          <button className="w-full rounded-lg bg-[var(--primary)] px-8 py-3 text-sm font-bold uppercase tracking-[0.28em] text-[#191a18] md:w-auto">
            Subscribe
          </button>
        </div>
      </section>
    </div>
  );
}
