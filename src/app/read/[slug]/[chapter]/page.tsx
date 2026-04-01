import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ReaderExperience } from "@/components/reader-experience";
import { getSeriesArtwork } from "@/lib/artwork";
import { resolveReaderPayload } from "@/lib/content";
import { siteConfig } from "@/lib/site";

type ReaderPageProps = {
  params: Promise<{ slug: string; chapter: string }>;
};

export async function generateMetadata({ params }: ReaderPageProps): Promise<Metadata> {
  const { slug, chapter } = await params;
  const { series, chapter: currentChapter } = await resolveReaderPayload(slug, chapter);

  if (!series || !currentChapter) {
    return {
      title: "Reading room",
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  return {
    title: `${series.title} — ${currentChapter.label}`,
    description: `${currentChapter.label}: ${currentChapter.title} in the Inkmori reading room.`,
    robots: {
      index: false,
      follow: true,
    },
    openGraph: {
      title: `${series.title} — ${currentChapter.label}`,
      description: `${currentChapter.label}: ${currentChapter.title} in the Inkmori reading room.`,
      url: `/read/${series.slug}/${currentChapter.slug}`,
      images: [getSeriesArtwork(series).cover],
    },
    twitter: {
      title: `${series.title} — ${currentChapter.label}`,
      description: `${currentChapter.label}: ${currentChapter.title} in the Inkmori reading room.`,
      images: [getSeriesArtwork(series).cover],
    },
    alternates: {
      canonical: `${siteConfig.url}/series/${series.slug}`,
    },
  };
}

export default async function ReaderPage({ params }: ReaderPageProps) {
  const { slug, chapter } = await params;
  const { series, chapter: currentChapter, older, newer, pageImages } = await resolveReaderPayload(slug, chapter);

  if (!series || !currentChapter) {
    notFound();
  }

  return (
    <ReaderExperience
      key={currentChapter.slug}
      series={{
        slug: series.slug,
        title: series.title,
        kicker: series.kicker,
        accent: series.accent,
        readingDirection: series.readingDirection,
        chapters: series.chapters,
      }}
      chapter={currentChapter}
      pageImages={pageImages}
      olderChapter={older}
      newerChapter={newer}
    />
  );
}
