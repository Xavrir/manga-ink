import { getMangaDexAtHomeServer } from "@/lib/mangadex";

const ALLOWED_HOSTS = new Set(["uploads.mangadex.org", "mangadex.org"]);

function isAllowedHost(hostname: string) {
  return ALLOWED_HOSTS.has(hostname) || hostname.endsWith(".mangadex.network");
}

async function fetchUpstreamImage(url: URL, userAgent: string) {
  return fetch(url, {
    headers: {
      "User-Agent": userAgent,
    },
  });
}

async function buildFreshPageUrl(chapterId: string, page: number, quality: string) {
  const response = await getMangaDexAtHomeServer(chapterId);
  const useDataSaver = quality === "data-saver" && response.chapter.dataSaver.length > 0;
  const folder = useDataSaver ? "data-saver" : "data";
  const fileNames = useDataSaver ? response.chapter.dataSaver : response.chapter.data;
  const fileName = fileNames[page];

  if (!fileName) {
    return undefined;
  }

  return new URL(`${response.baseUrl}/${folder}/${response.chapter.hash}/${fileName}`);
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const sourceUrl = requestUrl.searchParams.get("url");
  const chapterId = requestUrl.searchParams.get("chapterId");
  const pageIndex = Number.parseInt(requestUrl.searchParams.get("page") || "0", 10);
  const quality = requestUrl.searchParams.get("quality") || "data-saver";
  const userAgent = request.headers.get("user-agent") || "Inkmori/0.1";

  if (!sourceUrl) {
    return new Response("Missing url parameter", { status: 400 });
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(sourceUrl);
  } catch {
    return new Response("Invalid url parameter", { status: 400 });
  }

  if (parsedUrl.protocol !== "https:" || !isAllowedHost(parsedUrl.hostname)) {
    return new Response("Blocked upstream host", { status: 400 });
  }

  let upstream = await fetchUpstreamImage(parsedUrl, userAgent);

  if ((!upstream.ok || !upstream.body) && chapterId && Number.isFinite(pageIndex)) {
    const freshUrl = await buildFreshPageUrl(chapterId, pageIndex, quality);

    if (freshUrl) {
      upstream = await fetchUpstreamImage(freshUrl, userAgent);
    }
  }

  if (!upstream.ok || !upstream.body) {
    return new Response("Upstream image unavailable", { status: upstream.status || 502 });
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") || "image/jpeg",
      "Cache-Control": "public, s-maxage=600, stale-while-revalidate=86400",
    },
  });
}
