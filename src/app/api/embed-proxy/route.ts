import { NextResponse } from "next/server";
import { STREAMFREE_MIRRORS } from "@/lib/api";

const ALLOWED_EMBED_HOSTS = new Set(["strmfree.pk", "strmfree.st", "streamfree.top"]);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const target = searchParams.get("url");

  if (!target) {
    return new NextResponse("Missing url parameter", { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(target);
  } catch {
    return new NextResponse("Invalid url", { status: 400 });
  }

  if (!ALLOWED_EMBED_HOSTS.has(parsed.hostname)) {
    return new NextResponse("Host not allowed", { status: 403 });
  }

  const candidateUrls = [
    target,
    ...STREAMFREE_MIRRORS.map(
      (mirror) => `${mirror}${parsed.pathname}${parsed.search}`
    ),
  ];

  for (const url of [...new Set(candidateUrls)]) {
    try {
      const upstream = await fetch(url, {
        signal: AbortSignal.timeout(6000),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Referer: new URL(url).origin,
        },
      });

      if (!upstream.ok) continue;

      const origin = new URL(url).origin;
      let html = await upstream.text();

      // Inject <base> so relative scripts/styles resolve against the working mirror
      if (html.includes("<head>")) {
        html = html.replace("<head>", `<head><base href="${origin}/">`);
      } else {
        html = `<base href="${origin}/">${html}`;
      }

      return new NextResponse(html, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        },
      });
    } catch {
      // Try next mirror
    }
  }

  return new NextResponse(
    `<!DOCTYPE html><html lang="id"><body style="margin:0;background:#0D0F11;color:#F4F1EA;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center;padding:24px;"><div><h3 style="margin:0 0 8px">Stream Sedang Tidak Tersedia</h3><p style="margin:0;color:#9CA3AF;font-size:14px">Silakan pilih mirror atau kualitas lain di atas player.</p></div></body></html>`,
    {
      status: 502,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    }
  );
}
