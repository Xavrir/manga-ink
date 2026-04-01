import { redirect } from "next/navigation";

import { seriesCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default function RandomPage() {
  const randomSeries = seriesCatalog[Math.floor(Math.random() * seriesCatalog.length)] ?? seriesCatalog[0];
  redirect(`/series/${randomSeries.slug}`);
}
