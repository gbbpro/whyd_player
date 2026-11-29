export const WHYD = "https://openwhyd.org";

export const GENRES = [
  "electro",
  "hip-hop",
  "indie",
  "jazz",
  "metal",
  "pop",
  "punk",
  "reggae",
  "rock",
  "soul",
  "blues",
  "classical",
  "world",
] as const;

export type Track = {
  id: string; // post id
  eId: string;
  name: string;
  img?: string;
  uId?: string;
  uNm?: string;
  text?: string;
  plName?: string;
  plId?: string | number;
  reposts?: number;
  loves?: number;
};

export type Playlist = {
  id: string;
  name: string;
  nbTracks: number;
  img?: string;
};

export type UserInfo = { _id: string; handle?: string; name: string };

/* eslint-disable @typescript-eslint/no-explicit-any */
export function normalizeTrack(p: any): Track {
  return {
    id: String(p.pId ?? p._id),
    eId: p.eId ?? "",
    name: p.name ?? "Untitled",
    img: absImg(p.img),
    uId: p.uId,
    uNm: p.uNm,
    text: p.text || undefined,
    plName: p.pl?.name,
    plId: p.pl?.id,
    reposts: p.nbR ?? 0,
    loves: p.nbL ?? (Array.isArray(p.lov) ? p.lov.length : 0),
  };
}

export function absImg(img?: string): string | undefined {
  if (!img) return undefined;
  if (img.startsWith("//")) return "https:" + img;
  if (img.startsWith("/")) return WHYD + img;
  return img.replace(/^http:/, "https:");
}

/** Paths we allow the proxy to request on openwhyd.org. */
export function isAllowedPath(path: string): boolean {
  return (
    /^\/hot(\/[a-z0-9-]+)?$/i.test(path) ||
    /^\/u\/[a-f0-9]{24}(\/(info|playlists|playlist\/\d+))?$/i.test(path) ||
    /^\/[a-z0-9_.-]+(\/(info|playlists|playlist\/\d+))?$/i.test(path)
  );
}

export async function whydFetch(
  path: string,
  params: Record<string, string | number | undefined> = {},
  revalidate = 300
): Promise<any> {
  const url = new URL(WHYD + path);
  url.searchParams.set("format", "json");
  for (const [k, v] of Object.entries(params))
    if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  const res = await fetch(url, {
    next: { revalidate },
    headers: { "User-Agent": "whydradio (+https://vercel.app)" },
  });
  if (!res.ok) throw new Error(`Openwhyd ${res.status} for ${path}`);
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Openwhyd returned non-JSON for ${path}`);
  }
}

/** Posts endpoints return either an array or {tracks, hasMore}. */
export function toTracks(data: any): { tracks: Track[]; hasMore?: boolean } {
  const list = Array.isArray(data) ? data : data?.tracks ?? [];
  return {
    tracks: list.filter((p: any) => p && p.eId).map(normalizeTrack),
    hasMore: Array.isArray(data) ? undefined : data?.hasMore,
  };
}

export async function getHot(genre?: string, limit = 30, skip = 0) {
  const data = await whydFetch(genre ? `/hot/${genre}` : "/hot", { limit, skip });
  return toTracks(data);
}

export async function getUserInfo(handle: string): Promise<UserInfo | null> {
  try {
    const d = await whydFetch(`${userBase(handle)}/info`, {}, 3600);
    return d && d._id ? d : null;
  } catch {
    return null;
  }
}

export async function getUserPosts(handle: string, limit = 30, after?: string) {
  return toTracks(await whydFetch(userBase(handle), { limit, after }));
}

export async function getPlaylists(handle: string): Promise<Playlist[]> {
  try {
    const d = await whydFetch(`${userBase(handle)}/playlists`, {}, 900);
    return (Array.isArray(d) ? d : []).map((p: any) => ({
      id: String(p.id),
      name: p.name,
      nbTracks: p.nbTracks ?? 0,
      img: absImg(p.img),
    }));
  } catch {
    return [];
  }
}

export async function getPlaylistTracks(handle: string, id: string, limit = 200) {
  return toTracks(await whydFetch(`${userBase(handle)}/playlist/${id}`, { limit }));
}

/* ---------- Media sources ---------- */

export type Source = "yt" | "sc" | "vi" | "bc" | "dz" | "dm" | "fi" | "other";

export function sourceOf(eId: string): Source {
  const m = eId.match(/^\/(yt|sc|vi|bc|dz|dm|fi)\//);
  return (m?.[1] as Source) ?? "other";
}

export const SOURCE_LABEL: Record<Source, string> = {
  yt: "YouTube",
  sc: "SoundCloud",
  vi: "Vimeo",
  bc: "Bandcamp",
  dz: "Deezer",
  dm: "Dailymotion",
  fi: "Audio file",
  other: "Link",
};

/** Public page URL for a track, for "open in…" links and the links export. */
export function trackUrl(eId: string): string | undefined {
  const s = sourceOf(eId);
  const rest = eId.replace(/^\/[a-z]{2}\//, "").split("#")[0];
  switch (s) {
    case "yt":
      return `https://www.youtube.com/watch?v=${rest}`;
    case "sc":
      return `https://soundcloud.com/${rest}`;
    case "vi":
      return `https://vimeo.com/${rest}`;
    case "dm":
      return `https://www.dailymotion.com/video/${rest}`;
    case "dz":
      return `https://www.deezer.com/track/${rest}`;
    case "fi":
      return eId.slice(4);
    case "bc": {
      const [artist, , slug] = rest.split("/");
      return artist && slug ? `https://${artist}.bandcamp.com/track/${slug}` : undefined;
    }
  }
  return undefined;
}

export function splitName(name: string): { artist?: string; title: string } {
  const i = name.indexOf(" - ");
  if (i > 0) return { artist: name.slice(0, i).trim(), title: name.slice(i + 3).trim() };
  return { title: name.trim() };
}

/** A user can be addressed by handle ("adrien") or by 24-hex user id. */
export function userBase(handleOrId: string): string {
  return /^[a-f0-9]{24}$/i.test(handleOrId) ? `/u/${handleOrId}` : `/${handleOrId}`;
}

export type SearchPlaylist = Playlist & { href: string; uId?: string };

/** Openwhyd full-text search (posts + playlists). Works without a session. */
export async function search(q: string): Promise<{ tracks: Track[]; playlists: SearchPlaylist[] }> {
  const d = await whydFetch("/search", { q }, 600);
  const r = d?.results ?? {};
  const tracks = toTracks(r.posts ?? []).tracks;
  const playlists: SearchPlaylist[] = (Array.isArray(r.playlists) ? r.playlists : [])
    .map((p: any) => {
      const [uId, n] = Array.isArray(p.idParts) ? p.idParts : String(p.id ?? "").split("_");
      if (!uId || !n) return null;
      return {
        id: String(n),
        uId,
        name: p.name ?? "Playlist",
        nbTracks: p.nbTracks ?? 0,
        img: absImg(p.img),
        href: `/u/${uId}/playlist/${n}`,
      };
    })
    .filter(Boolean) as SearchPlaylist[];
  return { tracks, playlists };
}
