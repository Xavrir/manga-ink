/* eslint-disable @next/next/no-img-element */

import type { AccentName } from "@/lib/catalog";
import { getSeriesArtwork } from "@/lib/artwork";

type SeriesPosterProps = {
  slug: string;
  title: string;
  kicker: string;
  seal: string;
  accent: AccentName;
  coverImage?: string;
  heroImage?: string;
  className?: string;
  immersive?: boolean;
};

const palettes: Record<AccentName, { background: string; halo: string; band: string }> = {
  vermillion: {
    background:
      "linear-gradient(135deg, #161311 0%, #3a1a15 40%, #efe5d6 100%)",
    halo: "rgba(207,67,53,0.24)",
    band: "rgba(255,246,234,0.18)",
  },
  sage: {
    background:
      "linear-gradient(135deg, #141412 0%, #283127 42%, #e7e0d3 100%)",
    halo: "rgba(108,142,108,0.24)",
    band: "rgba(239,247,238,0.18)",
  },
  gold: {
    background:
      "linear-gradient(135deg, #151210 0%, #534120 42%, #efe5d4 100%)",
    halo: "rgba(193,151,60,0.22)",
    band: "rgba(255,247,224,0.18)",
  },
  indigo: {
    background:
      "linear-gradient(135deg, #121214 0%, #232b45 44%, #ece6d8 100%)",
    halo: "rgba(91,107,168,0.22)",
    band: "rgba(236,240,255,0.16)",
  },
};

export function SeriesPoster({
  slug,
  title,
  kicker,
  seal,
  accent,
  coverImage,
  heroImage,
  className = "",
  immersive = false,
}: SeriesPosterProps) {
  const palette = palettes[accent];
  const artwork = getSeriesArtwork({ slug, coverImage, heroImage });
  const imageUrl = immersive ? artwork.hero : artwork.cover;

  return (
    <div
      className={`ink-poster relative overflow-hidden rounded-[0.8rem] border border-[rgba(72,72,70,0.18)] bg-[var(--surface-high)] ${className}`}
      style={{ background: palette.background }}
    >
      <img src={imageUrl} alt={title} className="absolute inset-0 h-full w-full object-cover opacity-88" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,14,13,0.12),rgba(14,14,13,0.78))]" />
      <div className="absolute inset-0 opacity-80" style={{ background: `radial-gradient(circle at 18% 18%, ${palette.halo}, transparent 30%)` }} />
      <div className="absolute inset-0 opacity-40 mix-blend-screen" style={{ background: `linear-gradient(180deg, transparent 0%, ${palette.band} 100%)` }} />
      <div className="absolute right-4 top-4 rounded-full border border-[rgba(143,163,130,0.2)] bg-[rgba(14,14,13,0.58)] px-3 py-1 text-[0.62rem] uppercase tracking-[0.24em] text-[var(--primary)] backdrop-blur">
        {kicker}
      </div>
      <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
        <div className="seal-badge rounded-full px-3 py-1 text-[0.58rem] uppercase tracking-[0.26em] text-[var(--primary)]">
          {seal}
        </div>
        <div className="mt-4 max-w-[90%] space-y-2">
          <p className="font-display text-[1.9rem] leading-[0.95] text-[var(--foreground)] sm:text-[2.2rem]">
            {title}
          </p>
          <p className="max-w-[70%] text-[0.68rem] uppercase tracking-[0.24em] text-[rgba(238,225,205,0.68)] sm:text-[0.74rem]">
            Curated in the night room
          </p>
        </div>
      </div>

      {immersive ? (
        <div
          className="pointer-events-none absolute inset-0"
          style={{ maskImage: "linear-gradient(180deg, black 78%, transparent 100%)", background: "linear-gradient(180deg, transparent 60%, rgba(13,11,10,0.08) 100%)" }}
        />
      ) : null}
    </div>
  );
}
