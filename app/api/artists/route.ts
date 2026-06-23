import { NextRequest, NextResponse } from "next/server";

// Searches Deezer (free, no API key) for artists — returns name + photo.
// Deezer ranks by relevance/popularity, so the real artist comes first and we
// avoid the "five duplicate entries" problem.
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  if (!q) return NextResponse.json({ artists: [] });

  try {
    const url = `https://api.deezer.com/search/artist?q=${encodeURIComponent(q)}&limit=10`;
    const r = await fetch(url);
    if (!r.ok) return NextResponse.json({ artists: [] });

    const data = await r.json();
    const seen = new Set<string>();
    const artists = (data.data || [])
      .map((a: any) => ({
        name: a.name as string,
        image: (a.picture_medium || a.picture || "") as string,
        fans: (a.nb_fan || 0) as number,
      }))
      // de-dupe by lowercased name, keeping the first (most relevant) one
      .filter((a: any) => {
        const key = a.name.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 8);

    return NextResponse.json({ artists });
  } catch {
    return NextResponse.json({ artists: [] });
  }
}
