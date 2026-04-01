/* eslint-disable @next/next/no-img-element */

'use client'

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { AdSlot } from "@/components/ad-slot";
import { ArrowLeftIcon, ArrowRightIcon, BookmarkIcon, ListIcon, PlayIcon, SearchIcon, SettingsIcon, SunIcon, UserIcon } from "@/components/ui-icons";
import { getSeriesArtwork } from "@/lib/artwork";
import type { ChapterEntry, SeriesEntry } from "@/lib/catalog";
import {
  defaultReaderPreferences,
  loadReaderHistory,
  loadReaderPreferences,
  saveReaderPreferences,
  subscribeReaderHistory,
  subscribeReaderPreferences,
  type ReaderMode,
  type ReaderTone,
  upsertReaderHistory,
} from "@/lib/reader";

type ReaderExperienceProps = {
  series: Pick<SeriesEntry, "slug" | "title" | "kicker" | "accent" | "readingDirection" | "chapters">;
  chapter: ChapterEntry;
  pageImages?: string[];
  olderChapter?: ChapterEntry;
  newerChapter?: ChapterEntry;
};

const modeOptions: { value: ReaderMode; label: string }[] = [
  { value: "strip", label: "Vertical" },
  { value: "single", label: "Paginated" },
];

const toneOptions: { value: ReaderTone; label: string }[] = [
  { value: "void", label: "Nocturne" },
  { value: "sepia", label: "Slate" },
  { value: "paper", label: "Paper" },
];

function clampPage(page: number, pageCount: number) {
  return Math.min(Math.max(page, 1), pageCount);
}

function getReaderToneClasses(tone: ReaderTone) {
  if (tone === "paper") {
    return {
      frame: "bg-[#e8e0cf] text-[#1a1c18]",
      imageShell: "bg-[#efe7d9]",
      pageFrame: "border-[rgba(26,28,24,0.16)] bg-[#f8f3ea] shadow-[0_18px_50px_rgba(26,28,24,0.12)]",
      chrome: "bg-[rgba(232,224,207,0.86)] text-[#1a1c18] border-[rgba(26,28,24,0.12)]",
    };
  }

  if (tone === "sepia") {
    return {
      frame: "bg-[#24231d] text-[#e2dbca]",
      imageShell: "bg-[#171714]",
      pageFrame: "border-[rgba(255,248,236,0.08)] bg-[#f4ecdf] shadow-[0_18px_50px_rgba(0,0,0,0.28)]",
      chrome: "bg-[rgba(36,35,29,0.86)] text-[#e2dbca] border-[rgba(143,163,130,0.14)]",
    };
  }

  return {
    frame: "bg-[var(--reader-void)] text-[var(--foreground)]",
      imageShell: "bg-[var(--surface-low)]",
      pageFrame: "border-[rgba(255,248,236,0.08)] bg-[#f6f1e7] shadow-[0_18px_50px_rgba(0,0,0,0.34)]",
      chrome: "bg-[rgba(26,28,24,0.82)] text-[var(--foreground)] border-[rgba(72,72,70,0.16)]",
  };
}

function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (nextValue: T) => void;
}) {
  return (
    <div className="flex items-center gap-1 rounded-full border border-[rgba(72,72,70,0.18)] bg-[rgba(32,34,30,0.86)] p-1">
      {options.map((option) => {
        const active = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`rounded-full px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition ${
              active ? "bg-[var(--primary)] text-[#191a18]" : "text-[var(--paper-muted)] hover:text-[var(--foreground)]"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function ReaderExperience({ series, chapter, pageImages, olderChapter, newerChapter }: ReaderExperienceProps) {
  const preferencesSnapshot = useSyncExternalStore(
    subscribeReaderPreferences,
    () => JSON.stringify(loadReaderPreferences()),
    () => JSON.stringify(defaultReaderPreferences),
  );
  const preferences = JSON.parse(preferencesSnapshot) as typeof defaultReaderPreferences;
  const savedPage = useSyncExternalStore(
    subscribeReaderHistory,
    () => loadReaderHistory().find((entry) => entry.seriesSlug === series.slug && entry.chapterSlug === chapter.slug)?.page ?? 1,
    () => 1,
  );
  const [manualPage, setManualPage] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isChapterBrowserOpen, setIsChapterBrowserOpen] = useState(false);
  const [chapterQuery, setChapterQuery] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const pages = useMemo(() => Array.from({ length: chapter.pageCount }, (_, index) => index + 1), [chapter.pageCount]);
  const filteredReaderChapters = useMemo(() => {
    const normalizedQuery = chapterQuery.trim().toLowerCase();

    if (!normalizedQuery) {
      return series.chapters;
    }

    return series.chapters.filter((chapterItem) =>
      [chapterItem.label, chapterItem.title, chapterItem.number].some((value) => value.toLowerCase().includes(normalizedQuery)),
    );
  }, [chapterQuery, series.chapters]);
  const currentPage = clampPage(manualPage ?? savedPage, chapter.pageCount);
  const visiblePages = preferences.mode === "single" ? [currentPage] : pages;
  const progress = Math.round((currentPage / chapter.pageCount) * 100);
  const artwork = getSeriesArtwork({ slug: series.slug, chapters: pageImages?.length ? [{ ...chapter, pageImages }] : [chapter] });
  const toneClasses = getReaderToneClasses(preferences.tone);

  function openChapterBrowser() {
    setIsChapterBrowserOpen(true);
    setIsDrawerOpen(false);
  }

  function closeChapterBrowser() {
    setIsChapterBrowserOpen(false);
  }

  function openSettingsDrawer() {
    setIsDrawerOpen(true);
    setIsChapterBrowserOpen(false);
  }

  useEffect(() => {
    upsertReaderHistory({
      seriesSlug: series.slug,
      seriesTitle: series.title,
      chapterSlug: chapter.slug,
      chapterLabel: chapter.label,
      chapterTitle: chapter.title,
      kicker: series.kicker,
      accent: series.accent,
      href: `/read/${series.slug}/${chapter.slug}`,
      page: currentPage,
      pageCount: chapter.pageCount,
      updatedAt: new Date().toISOString(),
    });
  }, [chapter.label, chapter.pageCount, chapter.slug, chapter.title, currentPage, series.accent, series.kicker, series.slug, series.title]);

  useEffect(() => {
    if (!toastMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => setToastMessage(null), 1800);
    return () => window.clearTimeout(timeoutId);
  }, [toastMessage]);

  useEffect(() => {
    const activePage = document.getElementById(`reader-page-${currentPage}`);

    if (preferences.mode === "strip" && activePage) {
      activePage.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [currentPage, preferences.mode]);

  useEffect(() => {
    if (!isChapterBrowserOpen) {
      return;
    }

    const activeChapter = document.getElementById(`reader-chapter-${chapter.slug}`);
    activeChapter?.scrollIntoView({ block: "center" });
  }, [chapter.slug, isChapterBrowserOpen]);

  return (
    <div className={`reader-shell min-h-screen ${toneClasses.frame}`}>
      <div className="fixed left-0 right-0 top-0 z-[100] h-[2px] bg-[var(--surface-low)]">
        <div className="h-full bg-gradient-to-r from-[var(--primary)] to-[var(--foreground)] shadow-[0_0_8px_rgba(143,163,130,0.4)] transition-all" style={{ width: `${progress}%` }} />
      </div>

      <header className="fixed top-0 z-[60] flex w-full items-center justify-between border-b border-[rgba(72,72,70,0.1)] bg-[rgba(26,28,24,0.4)] px-4 py-4 opacity-70 backdrop-blur-md transition-opacity duration-500 hover:opacity-100 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 sm:gap-6">
          <Link href={`/series/${series.slug}`} className="group flex items-center gap-2 text-[var(--ink-soft)] transition-colors hover:text-[var(--primary)]">
            <ArrowLeftIcon className="h-5 w-5" />
            <span className="hidden text-xs uppercase tracking-[0.26em] group-hover:opacity-100 sm:inline-flex">Back to series</span>
          </Link>
          <button
            type="button"
            onClick={openChapterBrowser}
            className="flex items-center gap-2 rounded-full border border-[rgba(72,72,70,0.16)] bg-[rgba(32,34,30,0.82)] px-3 py-2 text-[var(--ink-soft)] transition hover:border-[rgba(143,163,130,0.22)] hover:bg-[var(--surface-high)] hover:text-[var(--primary)]"
            aria-label="Browse chapters"
            aria-expanded={isChapterBrowserOpen}
          >
            <ListIcon className="h-5 w-5" />
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.24em] sm:inline-flex">Chapters</span>
          </button>
          <div className="hidden h-4 w-px bg-[rgba(72,72,70,0.3)] sm:block" />
          <div className="flex flex-col">
            <h1 className="font-display text-lg italic text-[var(--primary)]">{series.title}</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--paper-muted)]">
              {chapter.label}: {chapter.title}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-6">
          <div className="hidden items-center gap-3 md:flex">
            <SegmentedControl
              value={preferences.mode}
              options={modeOptions}
              onChange={(mode) => {
                saveReaderPreferences({ ...preferences, mode });
                setToastMessage("Reader mode saved");
              }}
            />
          </div>

          <button
            type="button"
            onClick={openSettingsDrawer}
            className="rounded-full p-2 text-[var(--ink-soft)] transition hover:bg-[var(--surface-high)] hover:text-[var(--primary)]"
            aria-label="Reader settings"
          >
            <SettingsIcon className="h-5 w-5" />
          </button>
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(72,72,70,0.2)] bg-[var(--surface-highest)] text-[var(--paper-muted)]">
            <UserIcon className="h-4 w-4" />
          </div>
        </div>
      </header>

      <main className="relative flex min-h-screen flex-col items-center px-4 pb-32 pt-24 sm:px-6">
        <section className="flex w-full max-w-[1000px] flex-col items-center gap-0">
          {visiblePages.map((page, index) => (
            <div key={page} className="w-full">
              <div id={`reader-page-${page}`} className={`relative flex w-full items-center justify-center overflow-hidden ${toneClasses.imageShell}`}>
                <div className={`flex w-full items-center justify-center overflow-hidden border ${toneClasses.pageFrame}`}>
                  <img
                    src={(pageImages?.length ? pageImages : artwork.reader)[(page - 1) % (pageImages?.length ? pageImages.length : artwork.reader.length)]}
                    alt={`${series.title} page ${page}`}
                    className="w-full object-contain"
                    loading={page <= 2 ? "eager" : "lazy"}
                  />
                </div>
              </div>

              {preferences.mode === "strip" && index !== visiblePages.length - 1 ? <div className="h-8 w-full bg-[var(--background)]" /> : null}
            </div>
          ))}

          <aside className="my-20 w-full border-y border-[rgba(72,72,70,0.1)] bg-[rgba(21,21,20,0.5)] px-8 py-16 text-center">
            <span className="mb-8 block text-[10px] uppercase tracking-[0.3em] text-[rgba(173,171,169,0.4)]">Curated discovery</span>
            <div className="mx-auto grid max-w-2xl gap-12 md:grid-cols-2 md:items-center">
              <div className="space-y-4 text-left md:text-center">
                <h3 className="font-display text-2xl text-[var(--primary)]">The art of line</h3>
                <p className="text-sm leading-relaxed text-[var(--ink-soft)]">
                  Experience the physical editions: hand-bound volumes, premium paper, and gallery-grade prints for readers who stay after the chapter ends.
                </p>
                <button className="rounded-sm bg-[var(--primary)] px-6 py-2 text-xs font-bold uppercase tracking-[0.28em] text-[#191a18] transition hover:scale-105">
                  Explore boutique
                </button>
              </div>
              <div className="aspect-square overflow-hidden rounded-[0.8rem] border border-[rgba(72,72,70,0.2)] bg-[var(--surface)] shadow-xl grayscale transition duration-700 hover:grayscale-0">
                <img src={artwork.cover} alt={`${series.title} collector edition`} className="h-full w-full object-cover" />
              </div>
            </div>
          </aside>

          <div className="my-16 w-full max-w-3xl">
            <AdSlot label="Reading room sponsor" placement="reader-mid" size="728x90 / responsive" />
          </div>
        </section>

        <section className="mt-16 flex w-full max-w-4xl flex-col items-center px-4 text-center">
          <div className="mb-16 h-px w-24 bg-[rgba(72,72,70,0.24)]" />
          <p className="font-display text-4xl italic text-[var(--foreground)]">You have reached the shore.</p>
          <p className="mb-12 mt-4 text-sm uppercase tracking-[0.3em] text-[var(--paper-muted)]">{chapter.label} complete</p>

          <div className="grid w-full gap-6 md:grid-cols-3">
            {olderChapter ? (
              <Link href={`/read/${series.slug}/${olderChapter.slug}`} className="group flex flex-col items-center gap-4 bg-[var(--surface-low)] p-8 text-center transition hover:bg-[var(--surface-high)]">
                <ArrowLeftIcon className="h-5 w-5 text-[var(--ink-soft)] transition group-hover:text-[var(--primary)]" />
                <span className="text-xs font-bold uppercase tracking-[0.28em]">Previous</span>
                <span className="text-[10px] text-[var(--paper-muted)]">{olderChapter.label}</span>
              </Link>
            ) : (
              <div className="flex flex-col items-center gap-4 bg-[var(--surface-low)] p-8 text-center opacity-50">
                <ArrowLeftIcon className="h-5 w-5 text-[var(--ink-soft)]" />
                <span className="text-xs font-bold uppercase tracking-[0.28em]">Previous</span>
                <span className="text-[10px] text-[var(--paper-muted)]">Archive edge</span>
              </div>
            )}

            {newerChapter ? (
              <Link href={`/read/${series.slug}/${newerChapter.slug}`} className="group relative flex flex-col items-center gap-4 overflow-hidden border border-[rgba(143,163,130,0.2)] bg-[var(--surface-highest)] p-8 text-center">
                <div className="absolute inset-0 bg-[rgba(143,163,130,0.05)] opacity-0 transition group-hover:opacity-100" />
                <PlayIcon className="relative h-5 w-5 text-[var(--primary)]" />
                <span className="relative text-xs font-bold uppercase tracking-[0.28em] text-[var(--primary)]">Continue</span>
                <span className="relative text-[10px] text-[var(--paper-muted)]">{newerChapter.label}: {newerChapter.title}</span>
              </Link>
            ) : (
              <Link href={`/series/${series.slug}`} className="group relative flex flex-col items-center gap-4 overflow-hidden border border-[rgba(143,163,130,0.2)] bg-[var(--surface-highest)] p-8 text-center">
                <div className="absolute inset-0 bg-[rgba(143,163,130,0.05)] opacity-0 transition group-hover:opacity-100" />
                <BookmarkIcon className="relative h-5 w-5 text-[var(--primary)]" />
                <span className="relative text-xs font-bold uppercase tracking-[0.28em] text-[var(--primary)]">Series room</span>
                <span className="relative text-[10px] text-[var(--paper-muted)]">You&apos;re on the latest chapter</span>
              </Link>
            )}

            <Link href={`/series/${series.slug}`} className="group flex flex-col items-center gap-4 bg-[var(--surface-low)] p-8 text-center transition hover:bg-[var(--surface-high)]">
              <SunIcon className="h-5 w-5 text-[var(--ink-soft)] transition group-hover:text-[var(--primary)]" />
              <span className="text-xs font-bold uppercase tracking-[0.28em]">Series folio</span>
              <span className="text-[10px] text-[var(--paper-muted)]">Return to metadata and chapter list</span>
            </Link>
          </div>
        </section>
      </main>

      <nav className={`fixed bottom-8 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-1 rounded-full border px-2 py-2 shadow-2xl backdrop-blur-2xl transition hover:scale-105 ${toneClasses.chrome}`}>
        <button
          type="button"
          onClick={() => setManualPage(1)}
          className="flex h-10 w-10 items-center justify-center text-[var(--ink-soft)] transition hover:text-[var(--primary)]"
          aria-label="Go to first page"
        >
          <ArrowLeftIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setManualPage((page) => clampPage((page ?? currentPage) - 1, chapter.pageCount))}
          className="flex h-10 w-10 items-center justify-center text-[var(--ink-soft)] transition hover:text-[var(--primary)]"
          aria-label="Previous page"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={openChapterBrowser}
          className="flex items-center gap-3 rounded-full border border-[rgba(72,72,70,0.12)] bg-[rgba(54,56,50,0.28)] px-6 py-2"
          aria-label="Open chapter browser"
          aria-expanded={isChapterBrowserOpen}
        >
          <span className="text-[11px] font-bold tracking-[0.18em]">PAGE</span>
          <span className="font-display text-lg italic text-[var(--primary)]">{currentPage}</span>
          <span className="text-[10px] text-[rgba(173,171,169,0.4)]">/ {chapter.pageCount}</span>
        </button>

        <button
          type="button"
          onClick={() => setManualPage((page) => clampPage((page ?? currentPage) + 1, chapter.pageCount))}
          className="flex h-10 w-10 items-center justify-center text-[var(--ink-soft)] transition hover:text-[var(--primary)]"
          aria-label="Next page"
        >
          <ArrowRightIcon className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => setManualPage(chapter.pageCount)}
          className="flex h-10 w-10 items-center justify-center text-[var(--ink-soft)] transition hover:text-[var(--primary)]"
          aria-label="Go to last page"
        >
          <ArrowRightIcon className="h-4 w-4" />
        </button>

        <div className="mx-2 h-4 w-px bg-[rgba(72,72,70,0.3)]" />
        <button
          type="button"
          onClick={() => {
            const nextTone = toneOptions[(toneOptions.findIndex((option) => option.value === preferences.tone) + 1) % toneOptions.length]?.value ?? "void";
            saveReaderPreferences({ ...preferences, tone: nextTone });
            setToastMessage("Surface luminance saved");
          }}
          className="flex h-10 w-10 items-center justify-center text-[var(--ink-soft)] transition hover:text-[var(--primary)]"
          aria-label="Cycle surface tone"
        >
          <SunIcon className="h-4 w-4" />
        </button>
      </nav>

      {!isChapterBrowserOpen ? (
        <button
          type="button"
          onClick={openChapterBrowser}
          aria-label="Open chapter browser"
          className="fixed left-0 top-1/2 z-[60] flex -translate-y-1/2 items-center gap-2 rounded-r-full border border-l-0 border-[rgba(72,72,70,0.16)] bg-[rgba(26,28,24,0.92)] px-3 py-2.5 text-[var(--ink-soft)] shadow-[8px_0_20px_rgba(0,0,0,0.2)] backdrop-blur-xl transition hover:border-[rgba(143,163,130,0.22)] hover:text-[var(--primary)] sm:px-4 sm:py-3"
        >
          <ListIcon className="h-4 w-4" />
          <span className="hidden text-[10px] font-semibold uppercase tracking-[0.24em] sm:inline-flex">Index</span>
        </button>
      ) : null}

      <aside
        className={`fixed left-0 top-0 z-[120] flex h-full w-full max-w-96 -translate-x-full flex-col border-r border-[rgba(72,72,70,0.16)] bg-[var(--surface-low)] p-8 shadow-[20px_0_40px_rgba(0,0,0,0.5)] transition-transform duration-500 ${
          isChapterBrowserOpen ? "pointer-events-auto" : "pointer-events-none"
        } ${
          isChapterBrowserOpen ? "translate-x-0" : ""
        }`}
      >
        <div className="mb-10 flex items-center justify-between gap-4">
          <div>
            <span className="block text-[10px] uppercase tracking-[0.22em] text-[var(--paper-muted)]">Reading index</span>
            <span className="font-display text-2xl italic">Chapters</span>
          </div>
          <button type="button" onClick={closeChapterBrowser} className="text-[var(--ink-soft)] transition hover:text-[var(--primary)]">
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
        </div>

        <label className="relative mb-4 block">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--paper-muted)]" />
          <input
            type="search"
            value={chapterQuery}
            onChange={(event) => setChapterQuery(event.target.value)}
            placeholder="Find chapter number or title..."
            className="w-full rounded-full border border-[rgba(72,72,70,0.18)] bg-[rgba(14,14,13,0.45)] py-2.5 pl-10 pr-4 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[rgba(173,171,169,0.45)] focus:border-[rgba(143,163,130,0.28)]"
          />
        </label>

        <div className="mb-6 rounded-[0.8rem] border border-[rgba(72,72,70,0.16)] bg-[rgba(14,14,13,0.5)] px-4 py-4">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--paper-muted)]">Current</p>
          <p className="mt-2 font-display text-xl text-[var(--foreground)]">{chapter.label}</p>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">{chapter.title}</p>
        </div>

        <div className="scrollbar-hide flex-1 overflow-y-auto pr-1">
          <div className="space-y-1">
            {filteredReaderChapters.map((chapterItem) => {
              const active = chapterItem.slug === chapter.slug;

              return (
                <Link
                  key={chapterItem.slug}
                  id={`reader-chapter-${chapterItem.slug}`}
                  href={`/read/${series.slug}/${chapterItem.slug}`}
                  className={`group relative flex items-center justify-between gap-4 rounded-[0.7rem] border px-4 py-3 text-left transition ${
                    active
                      ? "border-[rgba(143,163,130,0.2)] bg-[var(--surface-high)] text-[var(--foreground)]"
                      : "border-transparent bg-[rgba(14,14,13,0.35)] text-[var(--paper-muted)] hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className={`mt-1 h-1.5 w-1.5 rounded-full ${active ? "bg-[var(--primary)]" : "bg-[rgba(173,171,169,0.3)] group-hover:bg-[var(--primary)]"}`} />
                    <div>
                      <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${active ? "text-[var(--primary)]" : "text-[var(--paper-muted)] group-hover:text-[var(--primary)]"}`}>
                        {chapterItem.label}
                      </p>
                      <p className="mt-1 text-sm leading-6">{chapterItem.title}</p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[10px] uppercase tracking-[0.2em] text-[var(--paper-muted)]">{chapterItem.released}</span>
                </Link>
              );
            })}
          </div>

          {!filteredReaderChapters.length ? (
            <div className="rounded-[0.7rem] border border-[rgba(72,72,70,0.16)] bg-[rgba(14,14,13,0.35)] px-4 py-5 text-sm text-[var(--ink-soft)]">
              No chapters matched &quot;{chapterQuery}&quot;.
            </div>
          ) : null}
        </div>
      </aside>

      <aside
        className={`fixed right-0 top-0 z-[120] flex h-full w-full max-w-80 translate-x-full flex-col border-l border-[rgba(72,72,70,0.16)] bg-[var(--surface-low)] p-8 shadow-[-20px_0_40px_rgba(0,0,0,0.5)] transition-transform duration-500 ${
          isDrawerOpen ? "pointer-events-auto" : "pointer-events-none"
        } ${
          isDrawerOpen ? "translate-x-0" : ""
        }`}
      >
        <div className="mb-14 flex items-center justify-between gap-4">
          <span className="font-display text-2xl italic">Refinement</span>
          <button type="button" onClick={() => setIsDrawerOpen(false)} className="text-[var(--ink-soft)] transition hover:text-[var(--primary)]">
            <ArrowRightIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-10">
          <div>
            <h4 className="mb-5 text-[10px] uppercase tracking-[0.2em] text-[var(--paper-muted)]">Reading orientation</h4>
            <div className="space-y-3">
              {modeOptions.map((option) => {
                const active = preferences.mode === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      saveReaderPreferences({ ...preferences, mode: option.value });
                      setToastMessage("Reader mode saved");
                    }}
                    className={`flex w-full items-center justify-between rounded-sm border px-4 py-3 text-left text-sm ${
                      active
                        ? "border-[rgba(143,163,130,0.2)] bg-[var(--surface-high)] text-[var(--foreground)]"
                        : "border-transparent bg-[rgba(14,14,13,0.5)] text-[var(--paper-muted)] hover:bg-[var(--surface)]"
                    }`}
                  >
                    <span>{option.label}</span>
                    {active ? <span className="text-[var(--primary)]">active</span> : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="mb-5 text-[10px] uppercase tracking-[0.2em] text-[var(--paper-muted)]">Surface luminance</h4>
            <div className="space-y-3">
              {toneOptions.map((option) => {
                const active = preferences.tone === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      saveReaderPreferences({ ...preferences, tone: option.value });
                      setToastMessage("Surface luminance saved");
                    }}
                    className={`flex w-full items-center justify-between rounded-sm border px-4 py-3 text-left text-sm ${
                      active
                        ? "border-[rgba(143,163,130,0.2)] bg-[var(--surface-high)] text-[var(--foreground)]"
                        : "border-transparent bg-[rgba(14,14,13,0.5)] text-[var(--paper-muted)] hover:bg-[var(--surface)]"
                    }`}
                  >
                    <span>{option.label}</span>
                    {active ? <span className="text-[var(--primary)]">active</span> : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-[0.8rem] border border-[rgba(72,72,70,0.16)] bg-[rgba(14,14,13,0.5)] p-4 text-sm leading-7 text-[var(--ink-soft)]">
            Inkmori quietly bookmarks your current page in local browser storage so the library can reopen the chapter where you left it.
          </div>
        </div>

        <div className="mt-auto pt-8 text-[10px] leading-relaxed text-[rgba(173,171,169,0.4)]">
          Designed for visual immersion. <br />
          Inkmori / Reading Room.
        </div>
      </aside>

      {isDrawerOpen || isChapterBrowserOpen ? (
        <button
          type="button"
          aria-label="Close reader panels"
          onClick={() => {
            setIsDrawerOpen(false);
            closeChapterBrowser();
          }}
          className="fixed inset-0 z-[110] bg-[rgba(14,14,13,0.6)] backdrop-blur-sm"
        />
      ) : null}

      {toastMessage ? (
        <div className="fixed bottom-24 left-1/2 z-[130] flex -translate-x-1/2 items-center gap-3 rounded-full bg-[var(--surface-high)] px-5 py-2.5 text-xs uppercase tracking-[0.22em] text-[var(--foreground)] shadow-2xl">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
          {toastMessage}
        </div>
      ) : null}
    </div>
  );
}
