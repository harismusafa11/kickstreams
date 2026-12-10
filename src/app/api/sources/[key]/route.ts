import { NextResponse } from "next/server";
import { fetchMatchSources } from "@/lib/api";

export async function GET(
  _req: Request,
  context: { params: Promise<{ key: string }> }
) {
  try {
    const { key } = await context.params;
    if (!key) {
      return NextResponse.json({ error: "Missing stream key" }, { status: 400 });
    }

    const result = await fetchMatchSources(key);
    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch stream sources", sources: [] },
      { status: 500 }
    );
  }
}
