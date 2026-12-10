import { NextResponse } from "next/server";
import { STREAMFREE_MIRRORS } from "@/lib/api";

const ALLOWED_HOSTS = new Set([
  "strmfree.pk",
  "strmfree.st",
  "streamfree.top",
  "a.espncdn.com",
  "espncdn.com",
]);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawUrl = searchParams.get("url");

  if (!rawUrl) {
    return new NextResponse("Missing url parameter", { status: 400 });
  }

  const candidateUrls: string[] = [];
  if (rawUrl.startsWith("/")) {
    for (const mirror of STREAMFREE_MIRRORS) {
      candidateUrls.push(`${mirror}${rawUrl}`);
    }
  } else {
    try {
      const parsed = new URL(rawUrl);
      if (!ALLOWED_HOSTS.has(parsed.hostname)) {
        return new NextResponse("Host not allowed", { status: 403 });
      }
      candidateUrls.push(rawUrl);
      // If it's one of the streamfree mirrors, add fallback mirrors
      if (parsed.hostname.includes("streamfree") || parsed.hostname.includes("strmfree")) {
        for (const mirror of STREAMFREE_MIRRORS) {
          const fallback = `${mirror}${parsed.pathname}${parsed.search}`;
          if (!candidateUrls.includes(fallback)) {
            candidateUrls.push(fallback);
          }
        }
      }
    } catch {
      return new NextResponse("Invalid url", { status: 400 });
    }
  }

  for (const targetUrl of candidateUrls) {
    try {
      const upstream = await fetch(targetUrl, {
        signal: AbortSignal.timeout(5000),
        headers: {
          "User-Agent": "kickTvStreams/2.0",
        },
      });
      if (!upstream.ok) continue;

      const contentType = upstream.headers.get("content-type") || "image/png";
      const buffer = await upstream.arrayBuffer();

      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=3600, s-maxage=3600",
        },
      });
    } catch {
      // Try next mirror
    }
  }

  return new NextResponse("Image unavailable", { status: 502 });
}
