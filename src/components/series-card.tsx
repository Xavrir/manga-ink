import Link from "next/link";

import { SeriesPoster } from "@/components/series-poster";
import { getSeriesTypeLabel } from "@/lib/artwork";
import type { SeriesEntry } from "@/lib/catalog";

type SeriesCardProps = {
  series: SeriesEntry;
  priority?: boolean;
};

export function SeriesCard({ series }: SeriesCardProps) {
  const latestChapter = series.chapters[0];

  return (
    <Link href={`/series/${series.slug}`} className="poster-shell group block space-y-5">
      <SeriesPoster
        slug={series.slug}
        title={series.title}
        kicker={series.kicker}
        seal={series.seal}
        accent={series.accent}
        coverImage={series.coverImage}
        heroImage={series.heroImage}
        className="aspect-[3/4]"
      />

      <div className="space-y-3 px-1">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-xl leading-tight text-[var(--foreground)] transition-colors duration-300 group-hover:text-[var(--primary)]">
              {series.title}
            </p>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">{latestChapter?.label}</p>
          </div>
          <span className="text-[0.62rem] uppercase tracking-[0.22em] text-[var(--paper-muted)]">
            {getSeriesTypeLabel(series)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[0.68rem] uppercase tracking-[0.2em] text-[var(--paper-muted)]">
          <span>{latestChapter?.released}</span>
          <span className="text-[var(--primary)]">{series.status}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {series.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[rgba(72,72,70,0.22)] bg-[var(--surface)] px-2 py-1 text-[0.62rem] uppercase tracking-[0.2em] text-[var(--paper-muted)]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
