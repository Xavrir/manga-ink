export type AccentName = "vermillion" | "sage" | "gold" | "indigo";

export type ChapterEntry = {
  source?: "mock" | "mangadex" | "weebcentral" | "xbato";
  sourceId?: string;
  slug: string;
  number: string;
  label: string;
  title: string;
  released: string;
  pageCount: number;
  pageImages?: string[];
  fresh?: boolean;
};

export type SeriesEntry = {
  source?: "mock" | "mangadex" | "weebcentral" | "xbato";
  sourceId?: string;
  slug: string;
  title: string;
  altTitle: string;
  author: string;
  year: number;
  type: "Manga" | "Manhwa" | "Manhua";
  status: "Ongoing" | "Complete" | "Hiatus";
  accent: AccentName;
  seal: string;
  kicker: string;
  description: string;
  pitch: string;
  tags: string[];
  readingDirection: "LTR" | "RTL";
  coverImage?: string;
  heroImage?: string;
  chapters: ChapterEntry[];
};

function createChapter(
  number: string,
  released: string,
  options: { fresh?: boolean; title?: string; pageCount?: number } = {},
): ChapterEntry {
  return {
    source: "mock",
    slug: `chapter-${number.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    number,
    label: `Chapter ${number}`,
    title: options.title ?? "Archive folio",
    released,
    pageCount: options.pageCount ?? 18,
    fresh: options.fresh,
  };
}

export const seriesCatalog: SeriesEntry[] = [
  {
    source: "mock",
    slug: "vagabond",
    title: "Vagabond",
    altTitle: "Musashi in ink and rain",
    author: "Takehiko Inoue",
    year: 1998,
    type: "Manga",
    status: "Hiatus",
    accent: "vermillion",
    seal: "Issue 07",
    kicker: "Steel and silence",
    description:
      "A drifter's chronicle rendered as tension, weather, and steel. The interface frames it like an archival folio instead of a game launcher.",
    pitch:
      "Long-form action and meditative quiet are staged like a museum wall label: restrained, tactile, and intentional.",
    tags: ["Action", "Historical", "Seinen"],
    readingDirection: "RTL",
    chapters: [
      createChapter("327", "3 days ago", { fresh: true, title: "Snow on the ridge", pageCount: 17 }),
      createChapter("326", "last week", { title: "The cut before dawn", pageCount: 19 }),
      createChapter("325", "11 days ago", { title: "Rain, straw, silence", pageCount: 16 }),
      createChapter("324", "2 weeks ago", { title: "Riverbank discipline", pageCount: 20 }),
      createChapter("323", "3 weeks ago", { title: "Lanterns in the brush", pageCount: 18 }),
    ],
  },
  {
    source: "mock",
    slug: "dandadan",
    title: "Dandadan",
    altTitle: "Occult static and teenage velocity",
    author: "Yukinobu Tatsu",
    year: 2021,
    type: "Manga",
    status: "Ongoing",
    accent: "gold",
    seal: "New run",
    kicker: "Static, speed, impact",
    description:
      "Explosive weekly energy treated with editorial discipline. Loud source material, quiet chrome around it.",
    pitch:
      "The browsing surface stays warm and paper-like so the covers can feel theatrical when they emerge into color.",
    tags: ["Action", "Comedy", "Supernatural"],
    readingDirection: "RTL",
    chapters: [
      createChapter("183", "5 hours ago", { fresh: true, title: "Signal from the storm drain", pageCount: 22 }),
      createChapter("182", "6 days ago", { title: "Occult rehearsal", pageCount: 21 }),
      createChapter("181", "13 days ago", { title: "Turbo corridor", pageCount: 19 }),
      createChapter("180", "20 days ago", { title: "Bell tower interference", pageCount: 20 }),
      createChapter("179", "27 days ago", { title: "Crabwalk at midnight", pageCount: 18 }),
    ],
  },
  {
    source: "mock",
    slug: "monster",
    title: "Monster",
    altTitle: "A clinical thriller in paper tones",
    author: "Naoki Urasawa",
    year: 1994,
    type: "Manga",
    status: "Complete",
    accent: "indigo",
    seal: "Archive",
    kicker: "Cold rooms, slow dread",
    description:
      "A precision thriller displayed with colder pigment and cleaner spacing, so each metadata line feels forensic.",
    pitch:
      "This treatment makes the catalog feel curated, not dumped into a generic streaming grid.",
    tags: ["Mystery", "Drama", "Psychological"],
    readingDirection: "RTL",
    chapters: [
      createChapter("162", "catalog complete", { fresh: true, title: "Names in the quiet ward", pageCount: 23 }),
      createChapter("161", "catalog complete", { title: "The corridor camera", pageCount: 21 }),
      createChapter("160", "catalog complete", { title: "Cold apartment light", pageCount: 19 }),
      createChapter("159", "catalog complete", { title: "Witness statement", pageCount: 18 }),
      createChapter("158", "catalog complete", { title: "The empty platform", pageCount: 20 }),
    ],
  },
  {
    source: "mock",
    slug: "solo-leveling",
    title: "Solo Leveling",
    altTitle: "A sharp vertical climb",
    author: "Chugong / Dubu",
    year: 2018,
    type: "Manhwa",
    status: "Complete",
    accent: "sage",
    seal: "Night read",
    kicker: "Vertical menace",
    description:
      "Built for long-strip reading, but the catalog skin keeps the presentation elegant instead of over-lit.",
    pitch:
      "Perfect for showing how the browse surface can remain tactile while the reader route turns nearly black.",
    tags: ["Action", "Fantasy", "Dungeon"],
    readingDirection: "LTR",
    chapters: [
      createChapter("200", "catalog complete", { fresh: true, title: "Shadow monarch's ascent", pageCount: 24 }),
      createChapter("199", "catalog complete", { title: "The ash gate opens", pageCount: 23 }),
      createChapter("198", "catalog complete", { title: "Night raid ledger", pageCount: 21 }),
      createChapter("197", "catalog complete", { title: "Black rank procession", pageCount: 22 }),
      createChapter("196", "catalog complete", { title: "Dungeon residue", pageCount: 20 }),
    ],
  },
  {
    source: "mock",
    slug: "witch-hat-atelier",
    title: "Witch Hat Atelier",
    altTitle: "Delicacy, ornament, ritual",
    author: "Kamome Shirahama",
    year: 2016,
    type: "Manga",
    status: "Ongoing",
    accent: "sage",
    seal: "Editor's pick",
    kicker: "Soft lines, hard craft",
    description:
      "Elegant fantasy with room for ornament. The page gets lighter and more airy around this title to let the linework breathe.",
    pitch:
      "A reminder that the visual system can flex between severity and softness without turning generic.",
    tags: ["Fantasy", "Adventure", "Seinen"],
    readingDirection: "RTL",
    chapters: [
      createChapter("83", "1 day ago", { fresh: true, title: "Ink circles and promises", pageCount: 20 }),
      createChapter("82", "8 days ago", { title: "Studio beneath the roots", pageCount: 18 }),
      createChapter("81", "15 days ago", { title: "The careful veil", pageCount: 19 }),
      createChapter("80", "22 days ago", { title: "Gold dust over the table", pageCount: 17 }),
      createChapter("79", "1 month ago", { title: "Apprentice marks", pageCount: 18 }),
    ],
  },
  {
    source: "mock",
    slug: "the-breaker-eternal-force",
    title: "The Breaker",
    altTitle: "Compressed impact, editorial edges",
    author: "Jeon Geuk-jin / Park Jin-hwan",
    year: 2022,
    type: "Manhwa",
    status: "Ongoing",
    accent: "gold",
    seal: "Weekly burn",
    kicker: "Pressure in the margins",
    description:
      "High-tempo martial arts displayed with stricter geometry and warmer metal notes.",
    pitch:
      "Useful for proving the design can handle louder genre art without collapsing into dashboard UI.",
    tags: ["Action", "Martial Arts", "Drama"],
    readingDirection: "LTR",
    chapters: [
      createChapter("108", "9 hours ago", { fresh: true, title: "Impact frame", pageCount: 23 }),
      createChapter("107", "7 days ago", { title: "The long exhale", pageCount: 22 }),
      createChapter("106", "14 days ago", { title: "Sect threshold", pageCount: 20 }),
      createChapter("105", "21 days ago", { title: "Broken courtyard", pageCount: 18 }),
      createChapter("104", "1 month ago", { title: "Counter stance", pageCount: 19 }),
    ],
  },
];

export const featuredSeries = seriesCatalog[0];

export const readingRoom = seriesCatalog.slice(1, 5);

export const latestUpdates = [
  { series: "Dandadan", chapter: "183", when: "5h", slug: "dandadan", accent: "gold" as AccentName },
  { series: "The Breaker", chapter: "108", when: "9h", slug: "the-breaker-eternal-force", accent: "gold" as AccentName },
  { series: "Witch Hat Atelier", chapter: "83", when: "1d", slug: "witch-hat-atelier", accent: "sage" as AccentName },
  { series: "Vagabond", chapter: "327", when: "3d", slug: "vagabond", accent: "vermillion" as AccentName },
  { series: "Solo Leveling", chapter: "200", when: "Archive", slug: "solo-leveling", accent: "sage" as AccentName },
];

export const types = ["all", "Manga", "Manhwa", "Manhua"] as const;

export function getSeriesBySlug(slug: string) {
  return seriesCatalog.find((entry) => entry.slug === slug);
}

export function getLatestChapter(series: SeriesEntry) {
  return series.chapters[0];
}

export function getChapterBySlug(series: SeriesEntry, chapterSlug: string) {
  return series.chapters.find((chapter) => chapter.slug === chapterSlug);
}

export function getChapterNeighbors(series: SeriesEntry, chapterSlug: string) {
  const chapterIndex = series.chapters.findIndex((chapter) => chapter.slug === chapterSlug);

  if (chapterIndex === -1) {
    return { newer: undefined, older: undefined };
  }

  return {
    newer: chapterIndex > 0 ? series.chapters[chapterIndex - 1] : undefined,
    older: chapterIndex < series.chapters.length - 1 ? series.chapters[chapterIndex + 1] : undefined,
  };
}

export function buildReaderHref(slug: string, chapterSlug: string) {
  return `/read/${slug}/${chapterSlug}`;
}

export function filterSeries(query: string, type: string) {
  const queryValue = query.trim().toLowerCase();

  return seriesCatalog.filter((entry) => {
    const matchesType = type === "all" || entry.type.toLowerCase() === type.toLowerCase();
    const haystack = [entry.title, entry.altTitle, entry.author, entry.description, ...entry.tags]
      .join(" ")
      .toLowerCase();

    const matchesQuery = !queryValue || haystack.includes(queryValue);

    return matchesType && matchesQuery;
  });
}
