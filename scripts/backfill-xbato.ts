import { getXbatoCatalogSeed, getXbatoSeriesById } from "@/lib/xbato";
import { persistResolvedSeries } from "@/lib/persistence";

async function main() {
  const limit = Number.parseInt(process.argv[2] || "50", 10);
  const start = Number.parseInt(process.argv[3] || "0", 10);
  const slugs = await getXbatoCatalogSeed(start + limit);
  const batch = slugs.slice(start, start + limit);

  console.log(`Backfilling Xbato series ${start}..${start + batch.length - 1}`);

  for (const [index, sourceId] of batch.entries()) {
    try {
      const series = await getXbatoSeriesById(sourceId);
      await persistResolvedSeries(series);
      console.log(`${start + index + 1}. persisted ${series.title} (${sourceId}) with ${series.chapters.length} chapters`);
    } catch (error) {
      console.error(`${start + index + 1}. failed ${sourceId}`, error);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
