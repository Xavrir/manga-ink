export const siteConfig = {
  name: "Inkmori",
  titleTemplate: "%s | Inkmori",
  description:
    "A premium manga reading room with fast discovery, immersive reading, and an editorial dark interface built for late-night browsing.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://inkmori.example",
  locale: "en_US",
};

export function getSiteUrl(path = "/") {
  return new URL(path, siteConfig.url).toString();
}
