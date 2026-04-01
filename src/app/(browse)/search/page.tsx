import Link from "next/link";
import type { Metadata } from "next";

import { AdSlot } from "@/components/ad-slot";
import { SeriesCard } from "@/components/series-card";
import { GridIcon, ListIcon, SearchIcon, TuneIcon } from "@/components/ui-icons";
import { getSearchResults } from "@/lib/content";
import { types } from "@/lib/catalog";
import { siteConfig } from "@/lib/site";

export const revalidate = 60;

type SearchPageProps = {
  searchParams: Promise<{ q?: string | string[]; type?: string | string[] }>;
};

function readFirst(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

const featuredGenres = ["Seinen", "Mystery", "Fantasy", "Historical"];

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const params = await searchParams;
  const query = readFirst(params.q);

  return {
    title: query ? `Search: ${query}` : "Search & Discovery",
    description: query
      ? `Search the Inkmori catalog for ${query} across titles, creators, and editorial tags.`
      : "Search the Inkmori catalog by title, creator, and genre with a fast editorial discovery interface.",
    alternates: {
      canonical: "/search",
    },
    robots: query
      ? {
          index: false,
          follow: true,
        }
      : undefined,
    openGraph: {
      title: query ? `Search ${query} | ${siteConfig.name}` : `Search & Discovery | ${siteConfig.name}`,
      description: query
        ? `Catalog results for ${query} in the Inkmori reading room.`
        : "Explore the Inkmori catalog by title, creator, and genre.",
      url: "/search",
    },
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = readFirst(params.q);
  const selectedType = readFirst(params.type) || "all";
  const results = await getSearchResults(query, selectedType);

  return (
    <div className="mx-auto max-w-screen-2xl px-4 pb-16 pt-24 sm:px-8">
      <section className="max-w-screen-xl pt-12">
        <div className="mb-12 flex flex-col gap-2">
          <span className="text-xs uppercase tracking-[0.3em] text-[rgba(173,171,169,0.6)]">Discovery portal</span>
          <h1 className="font-display text-5xl font-light italic text-[var(--foreground)] md:text-7xl">
            Find your next <span className="font-normal text-[var(--primary)]">obsession.</span>
          </h1>
        </div>

        <form action="/search" className="group relative max-w-4xl">
          <div className="pointer-events-none absolute inset-y-0 left-6 flex items-center text-[var(--outline)] transition-colors group-focus-within:text-[var(--primary)]">
            <SearchIcon className="h-6 w-6" />
          </div>
          <input
            name="q"
            defaultValue={query}
            placeholder="Search by title, author, or publisher..."
            className="w-full border-b-2 border-[rgba(72,72,70,0.3)] bg-[var(--surface-low)] py-6 pl-16 pr-8 text-xl outline-none transition-all placeholder:text-[rgba(173,171,169,0.4)] hover:bg-[var(--surface)] focus:border-[var(--primary)]"
          />
          <input type="hidden" name="type" value={selectedType} />
        </form>
      </section>

      <section className="mt-8 flex flex-col gap-12 md:flex-row">
        <aside className="w-full flex-shrink-0 md:w-64">
          <div className="sticky top-28 space-y-10">
            <div>
              <h3 className="mb-6 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.28em] text-[var(--paper-muted)]">
                <TuneIcon className="h-4 w-4" />
                Filter by
              </h3>
              <div className="space-y-4">
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-[var(--ink-soft)]">Genre</label>
                  <div className="flex flex-wrap gap-2">
                    {featuredGenres.map((genre) => (
                      <span
                        key={genre}
                        className={`rounded-full border px-3 py-1 text-xs transition ${
                          query.toLowerCase().includes(genre.toLowerCase())
                            ? "border-[rgba(143,163,130,0.4)] bg-[rgba(143,163,130,0.12)] text-[var(--primary)]"
                            : "border-[rgba(72,72,70,0.22)] bg-[var(--surface)] text-[var(--paper-muted)]"
                        }`}
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <label className="mb-3 block text-sm font-medium text-[var(--ink-soft)]">Type</label>
                  <div className="space-y-2">
                    {types.map((type) => {
                      const active = selectedType.toLowerCase() === type.toLowerCase();

                      return (
                        <Link
                          key={type}
                          href={`/search?${new URLSearchParams({ ...(query ? { q: query } : {}), type })}`}
                          className={`block border-b px-1 py-2 text-sm transition ${
                            active
                              ? "border-[var(--primary)] text-[var(--primary)]"
                              : "border-[rgba(72,72,70,0.18)] text-[var(--paper-muted)] hover:text-[var(--foreground)]"
                          }`}
                        >
                          {type === "all" ? "All formats" : type}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[0.8rem] border border-[rgba(72,72,70,0.18)] bg-[var(--surface-low)] p-6">
              <p className="text-xs italic leading-6 text-[rgba(173,171,169,0.7)]">
                &quot;The library is a sphere whose exact center is any one of its hexagons and whose circumference is inaccessible.&quot;
              </p>
            </div>

            <AdSlot label="Search shelf sponsor" placement="search-sidebar" size="300x250" compact />
          </div>
        </aside>

        <div className="flex-grow">
          <div className="mb-8 flex items-center justify-between gap-4">
            <p className="text-sm text-[var(--ink-soft)]">
              Showing <span className="font-bold text-[var(--foreground)]">{results.length}</span>
              {query ? (
                <>
                  {" "}results for <span className="italic text-[var(--primary)]">&quot;{query}&quot;</span>
                </>
              ) : (
                " catalog matches"
              )}
            </p>
            <div className="flex gap-4 text-[var(--paper-muted)]">
              <GridIcon className="h-5 w-5 text-[var(--foreground)]" />
              <ListIcon className="h-5 w-5 opacity-40" />
            </div>
          </div>

          {results.length ? (
            <div className="grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-3 xl:grid-cols-4">
              {results.map((series) => (
                <SeriesCard key={series.slug} series={series} />
              ))}
            </div>
          ) : (
            <div className="rounded-[0.8rem] border border-[rgba(72,72,70,0.18)] bg-[var(--surface)] p-10 text-center">
              <p className="font-display text-3xl italic text-[var(--foreground)]">No shelf matched that query.</p>
              <p className="mt-4 text-[var(--ink-soft)]">Try a creator, tone, or type filter to reopen the room.</p>
              <Link href="/search" className="mt-6 inline-flex rounded-lg border border-[rgba(72,72,70,0.24)] px-5 py-3 text-xs uppercase tracking-[0.28em] text-[var(--paper-muted)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]">
                Reset search
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
