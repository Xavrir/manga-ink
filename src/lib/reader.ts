import type { AccentName } from "@/lib/catalog";

export type ReaderMode = "strip" | "single";
export type ReaderTone = "void" | "paper" | "sepia";

export type ReaderPreferences = {
  mode: ReaderMode;
  tone: ReaderTone;
};

export type ReaderHistoryEntry = {
  seriesSlug: string;
  seriesTitle: string;
  chapterSlug: string;
  chapterLabel: string;
  chapterTitle: string;
  kicker: string;
  accent: AccentName;
  href: string;
  page: number;
  pageCount: number;
  updatedAt: string;
};

export const defaultReaderPreferences: ReaderPreferences = {
  mode: "strip",
  tone: "void",
};

const READER_PREFERENCES_KEY = "inkmori.reader.preferences";
const READER_HISTORY_KEY = "inkmori.reader.history";
const MAX_HISTORY_ITEMS = 4;
const READER_PREFERENCES_EVENT = "inkmori:reader-preferences";
const READER_HISTORY_EVENT = "inkmori:reader-history";

function emitReaderEvent(eventName: string) {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new Event(eventName));
}

function readStorageValue<T>(key: string, fallback: T) {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const rawValue = window.localStorage.getItem(key);

    if (!rawValue) {
      return fallback;
    }

    return JSON.parse(rawValue) as T;
  } catch {
    return fallback;
  }
}

export function loadReaderPreferences() {
  const preferences = readStorageValue<Partial<ReaderPreferences>>(READER_PREFERENCES_KEY, {});

  return {
    mode: preferences.mode ?? defaultReaderPreferences.mode,
    tone: preferences.tone ?? defaultReaderPreferences.tone,
  } satisfies ReaderPreferences;
}

export function saveReaderPreferences(preferences: ReaderPreferences) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(READER_PREFERENCES_KEY, JSON.stringify(preferences));
  emitReaderEvent(READER_PREFERENCES_EVENT);
}

export function loadReaderHistory() {
  return readStorageValue<ReaderHistoryEntry[]>(READER_HISTORY_KEY, []);
}

export function upsertReaderHistory(entry: ReaderHistoryEntry) {
  if (typeof window === "undefined") {
    return [];
  }

  const history = loadReaderHistory().filter(
    (item) => !(item.seriesSlug === entry.seriesSlug && item.chapterSlug === entry.chapterSlug),
  );

  const nextHistory = [entry, ...history]
    .sort((left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime())
    .slice(0, MAX_HISTORY_ITEMS);

  window.localStorage.setItem(READER_HISTORY_KEY, JSON.stringify(nextHistory));
  emitReaderEvent(READER_HISTORY_EVENT);

  return nextHistory;
}

export function subscribeReaderPreferences(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  window.addEventListener("storage", onStoreChange);
  window.addEventListener(READER_PREFERENCES_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(READER_PREFERENCES_EVENT, onStoreChange);
  };
}

export function subscribeReaderHistory(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  window.addEventListener("storage", onStoreChange);
  window.addEventListener(READER_HISTORY_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(READER_HISTORY_EVENT, onStoreChange);
  };
}
