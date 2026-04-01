'use client'

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { loadReaderHistory, subscribeReaderHistory, type ReaderHistoryEntry } from "@/lib/reader";

const accentColorByName = {
  vermillion: "var(--shu-red)",
  sage: "#6f8466",
  gold: "#9f7b2b",
  indigo: "#5b647f",
} as const;

function formatUpdatedAt(value: string) {
  const timestamp = new Date(value).getTime();
  const differenceInHours = Math.round((Date.now() - timestamp) / (1000 * 60 * 60));

  if (differenceInHours <= 1) {
    return "just now";
  }

  if (differenceInHours < 24) {
    return `${differenceInHours}h ago`;
  }

  const differenceInDays = Math.round(differenceInHours / 24);
  return `${differenceInDays}d ago`;
}

export function ContinueReading() {
  const historySnapshot = useSyncExternalStore(
    subscribeReaderHistory,
    () => JSON.stringify(loadReaderHistory()),
    () => JSON.stringify([] as ReaderHistoryEntry[]),
  );
  const history = JSON.parse(historySnapshot) as ReaderHistoryEntry[];

  if (!history.length) {
    return null;
  }

  return (
    <section className="space-y-6">
      <div className="space-y-3">
        <p className="text-[0.72rem] uppercase tracking-[0.34em] text-[var(--paper-muted)]">Guest history</p>
        <div className="space-y-4">
          <h2 className="max-w-4xl font-display text-4xl italic leading-[0.96] text-[var(--foreground)] sm:text-5xl">
            Continue where the room stayed open.
          </h2>
          <p className="max-w-2xl text-base leading-8 text-[var(--ink-soft)]">
            Recent folios stay bookmarked on this device, with page progress kept like a quiet ribbon between visits.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {history.slice(0, 2).map((entry) => {
          const accentColor = accentColorByName[entry.accent];
          const progress = Math.round((entry.page / entry.pageCount) * 100);

          return (
            <Link
              key={`${entry.seriesSlug}-${entry.chapterSlug}`}
              href={entry.href}
              className="relative overflow-hidden rounded-[0.8rem] border border-[rgba(72,72,70,0.18)] bg-[var(--surface)] p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[rgba(143,163,130,0.28)] sm:p-7"
            >
              <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: accentColor }} />

              <div className="flex items-start justify-between gap-4">
                <div className="space-y-3">
                  <p className="text-[0.7rem] uppercase tracking-[0.28em] text-[var(--paper-muted)]">
                    Resume folio / {formatUpdatedAt(entry.updatedAt)}
                  </p>
                  <div>
                    <p className="font-display text-3xl text-[var(--foreground)]">{entry.seriesTitle}</p>
                    <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
                      {entry.chapterLabel}: {entry.chapterTitle}
                    </p>
                  </div>
                </div>

                <span
                  className="rounded-full border px-3 py-2 text-[0.68rem] uppercase tracking-[0.22em]"
                  style={{ borderColor: accentColor, color: accentColor }}
                >
                  {entry.kicker}
                </span>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between text-[0.72rem] uppercase tracking-[0.2em] text-[var(--paper-muted)]">
                  <span>
                    Page {entry.page.toString().padStart(2, "0")} / {entry.pageCount.toString().padStart(2, "0")}
                  </span>
                  <span>{progress}% marked</span>
                </div>
                <div className="h-[1px] w-full overflow-hidden bg-[var(--ink-line)]">
                  <div className="h-full transition-all duration-700" style={{ width: `${progress}%`, backgroundColor: accentColor }} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
