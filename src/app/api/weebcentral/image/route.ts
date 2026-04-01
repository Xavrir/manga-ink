const ALLOWED_HOSTS = new Set(["temp.compsci88.com"]);

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const sourceUrl = requestUrl.searchParams.get("url");

  if (!sourceUrl) {
    return new Response("Missing url parameter", { status: 400 });
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(sourceUrl);
  } catch {
    return new Response("Invalid url parameter", { status: 400 });
  }

  if (parsedUrl.protocol !== "https:" || !ALLOWED_HOSTS.has(parsedUrl.hostname)) {
    return new Response("Blocked upstream host", { status: 400 });
  }

  const upstream = await fetch(parsedUrl, {
    headers: {
      "User-Agent": request.headers.get("user-agent") || "Inkmori/0.1",
    },
  });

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
