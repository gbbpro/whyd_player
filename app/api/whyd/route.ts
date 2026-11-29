import { NextRequest, NextResponse } from "next/server";
import { WHYD, isAllowedPath, toTracks, trackUrl } from "@/lib/whyd";

/**
 * Thin, allow-listed proxy to the Openwhyd Data Export API.
 *   /api/whyd?path=/adrien&limit=20&after=<pId>
 *   /api/whyd?path=/hot/electro&skip=30
 *   /api/whyd?path=/adrien/playlist/1&export=links|json   (download)
 */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const path = sp.get("path") ?? "";
  if (!isAllowedPath(path)) {
    return NextResponse.json({ error: "Path not allowed" }, { status: 400 });
  }

  const exportFmt = sp.get("export");
  const url = new URL(WHYD + path);
  url.searchParams.set("format", "json");
  const limit = Math.min(Number(sp.get("limit") ?? (exportFmt ? 10000 : 30)) || 30, 10000);
  url.searchParams.set("limit", String(limit));
  for (const k of ["after", "skip"]) {
    const v = sp.get(k);
    if (v && /^[a-z0-9]+$/i.test(v)) url.searchParams.set(k, v);
  }

  const res = await fetch(url, { next: { revalidate: 300 } });
  if (!res.ok) {
    return NextResponse.json({ error: `Openwhyd responded ${res.status}` }, { status: 502 });
  }
  const raw = await res.json().catch(() => null);
  if (raw === null) return NextResponse.json({ error: "Bad upstream response" }, { status: 502 });

  const fileBase = path.replace(/^\//, "").replace(/\//g, "-") || "openwhyd";

  if (exportFmt === "links") {
    const lines = toTracks(raw)
      .tracks.map((t) => trackUrl(t.eId))
      .filter(Boolean)
      .join("\n");
    return new NextResponse(lines + "\n", {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `attachment; filename="${fileBase}.txt"`,
      },
    });
  }
  if (exportFmt === "json") {
    return new NextResponse(JSON.stringify(raw, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${fileBase}.json"`,
      },
    });
  }

  return NextResponse.json(toTracks(raw), {
    headers: { "Cache-Control": "s-maxage=300, stale-while-revalidate=600" },
  });
}
