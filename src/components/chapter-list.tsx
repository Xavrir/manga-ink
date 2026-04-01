"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { SearchIcon } from "@/components/ui-icons";
import { buildReaderHref, type SeriesEntry } from "@/lib/catalog";

type ChapterListProps = {
  series: SeriesEntry;
};

export function ChapterList({ series }: ChapterListProps) {
  const [query, setQuery] = useState("");

  const filteredChapters = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return series.chapters;
    }

    return series.chapters.filter((chapter) =>
      [chapter.label, chapter.title, chapter.number].some((value) => value.toLowerCase().includes(normalizedQuery)),
    );
  }, [query, series.chapters]);

  return (
    <div className="overflow-hidden rounded-[0.8rem] bg-[var(--surface)]">
      <div className="border-b border-[rgba(72,72,70,0.16)] px-5 py-4 sm:px-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.72rem] uppercase tracking-[0.3em] text-[var(--paper-muted)]">
            Chapter catalog
          </p>

          {series.chapters.length ? (
            <label className="relative block w-full max-w-sm">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--paper-muted)]" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Find chapter number or title..."
                className="w-full rounded-full border border-[rgba(72,72,70,0.18)] bg-[rgba(14,14,13,0.45)] py-2.5 pl-10 pr-4 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[rgba(173,171,169,0.45)] focus:border-[rgba(143,163,130,0.28)]"
              />
            </label>
          ) : null}
        </div>
      </div>

      {series.chapters.length ? (
        filteredChapters.length ? (
          <div className="divide-y divide-[rgba(72,72,70,0.16)]">
            {filteredChapters.map((chapter) => (
              <Link
                key={chapter.slug}
                href={buildReaderHref(series.slug, chapter.slug)}
                className="flex items-center justify-between gap-4 px-5 py-5 transition duration-300 hover:bg-[var(--surface-highest)] sm:px-7"
              >
                <div className="flex items-center gap-3">
                  <span className={`ink-dot h-2.5 w-2.5 rounded-full ${chapter.fresh ? "bg-[var(--primary)]" : "bg-[var(--outline)]"}`} />
                  <div>
                    <p className="text-[0.76rem] font-semibold uppercase tracking-[0.24em] text-[var(--primary)]">
                      {chapter.label}
                    </p>
                    <p className="mt-1 text-base text-[var(--foreground)]">{chapter.title}</p>
                  </div>
                </div>

                <span className="text-[0.72rem] uppercase tracking-[0.2em] text-[var(--paper-muted)]">
                  {chapter.released}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="px-5 py-8 text-sm leading-7 text-[var(--ink-soft)] sm:px-7">
            No chapters matched &quot;{query}&quot;.
          </div>
        )
      ) : (
        <div className="px-5 py-8 text-sm leading-7 text-[var(--ink-soft)] sm:px-7">
          No readable chapters are available for this title yet.
        </div>
      )}
    </div>
  );
}
