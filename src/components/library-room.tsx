/* eslint-disable @next/next/no-img-element */

"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

import { getSeriesArtwork } from "@/lib/artwork";
import { getSeriesBySlug } from "@/lib/catalog";
import { loadReaderHistory, subscribeReaderHistory, type ReaderHistoryEntry } from "@/lib/reader";

const tabs = ["Recently Read", "Bookmarked", "History"] as const;

function progressFor(entry: ReaderHistoryEntry) {
  return Math.round((entry.page / entry.pageCount) * 100);
}

export function LibraryRoom() {
  const historySnapshot = useSyncExternalStore(
    subscribeReaderHistory,
    () => JSON.stringify(loadReaderHistory()),
    () => JSON.stringify([] as ReaderHistoryEntry[]),
  );
  const history = JSON.parse(historySnapshot) as ReaderHistoryEntry[];
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Recently Read");

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 pb-16 pt-32 sm:px-8">
      <header className="mb-16">
        <h1 className="font-display text-5xl font-light italic tracking-tight text-[var(--foreground)] md:text-7xl">
          Your Private Collection
        </h1>
        <p className="mt-4 max-w-lg font-light leading-relaxed text-[var(--ink-soft)]">
          A silent archive of the worlds you&apos;ve visited and the ones you&apos;ve yet to explore. Curated by you, hosted by Inkmori.
        </p>
      </header>

      <div className="scrollbar-hide mb-12 flex space-x-12 overflow-x-auto pb-2">
        {tabs.map((tab) => {
          const active = activeTab === tab;

          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`flex items-center gap-3 font-display text-2xl font-medium ${
                active ? "text-[var(--primary)]" : "text-[var(--paper-muted)] hover:text-[var(--foreground)]"
              }`}
            >
              {tab}
              {active ? <span className="h-px w-8 bg-[var(--primary)] transition-all" /> : null}
            </button>
          );
        })}
      </div>

      {activeTab === "Recently Read" ? (
        history.length ? (
          <section className="grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {history.map((entry) => {
              const series = getSeriesBySlug(entry.seriesSlug);
              const artwork = getSeriesArtwork(series ?? entry.seriesSlug);
              const progress = progressFor(entry);

              return (
                <article key={`${entry.seriesSlug}-${entry.chapterSlug}`} className="group">
                  <div className="relative mb-6 aspect-[3/4] overflow-hidden rounded-[0.8rem] bg-[var(--surface)] transition duration-500 group-hover:scale-[1.02]">
                    <img src={artwork.cover} alt={entry.seriesTitle} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 flex items-end bg-gradient-to-t from-[rgba(14,14,13,0.82)] via-transparent to-transparent p-6 opacity-0 transition duration-500 group-hover:opacity-100">
                      <Link href={entry.href} className="w-full rounded-lg bg-[var(--primary)] py-3 text-center font-bold text-[#191a18]">
                        Resume Reading
                      </Link>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-xl leading-tight text-[var(--foreground)]">{entry.seriesTitle}</h3>
                      <span className="text-xs uppercase tracking-[0.28em] text-[var(--paper-muted)]">{series?.tags[0] ?? "Archive"}</span>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-4">
                      <span className="text-sm text-[var(--ink-soft)]">
                        {entry.chapterLabel} / {entry.page} of {entry.pageCount}
                      </span>
                      <div className="h-1 w-24 overflow-hidden rounded-full bg-[var(--surface-highest)]">
                        <div className="h-full bg-[var(--primary)]" style={{ width: `${progress}%` }} />
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        ) : (
          <div className="rounded-[0.8rem] border border-[rgba(72,72,70,0.18)] bg-[var(--surface)] p-10 text-center">
            <p className="font-display text-3xl italic text-[var(--foreground)]">The shelves are still quiet.</p>
            <p className="mt-3 text-[var(--ink-soft)]">Open a chapter and Inkmori will keep your place here.</p>
          </div>
        )
      ) : null}

      {activeTab === "Bookmarked" ? (
        <div className="rounded-[0.8rem] border border-[rgba(72,72,70,0.18)] bg-[var(--surface)] p-10 text-center">
          <p className="font-display text-3xl italic text-[var(--foreground)]">Bookmarks are coming soon.</p>
          <p className="mt-3 text-[var(--ink-soft)]">This shelf will hold the series you mark for later once bookmark persistence is wired.</p>
        </div>
      ) : null}

      {activeTab === "History" ? (
        <section className="space-y-4">
          {history.length ? (
            history.map((entry) => (
              <Link
                key={`${entry.seriesSlug}-${entry.chapterSlug}-history`}
                href={entry.href}
                className="flex items-center justify-between gap-4 rounded-[0.8rem] border border-[rgba(72,72,70,0.18)] bg-[var(--surface)] px-6 py-5 transition hover:border-[rgba(143,163,130,0.25)]"
              >
                <div>
                  <p className="font-display text-2xl text-[var(--foreground)]">{entry.seriesTitle}</p>
                  <p className="mt-1 text-sm text-[var(--ink-soft)]">{entry.chapterLabel}: {entry.chapterTitle}</p>
                </div>
                <p className="text-xs uppercase tracking-[0.28em] text-[var(--paper-muted)]">Page {entry.page}</p>
              </Link>
            ))
          ) : (
            <div className="rounded-[0.8rem] border border-[rgba(72,72,70,0.18)] bg-[var(--surface)] p-10 text-center">
              <p className="font-display text-3xl italic text-[var(--foreground)]">No history yet.</p>
            </div>
          )}
        </section>
      ) : null}
    </main>
  );
}
