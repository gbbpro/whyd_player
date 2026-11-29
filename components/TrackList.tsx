"use client";

import { useState } from "react";
import Link from "next/link";
import { usePlayer } from "./PlayerContext";
import { sourceOf, SOURCE_LABEL, splitName, type Track } from "@/lib/whyd";

type Props = {
  initial: Track[];
  /** Openwhyd path used to fetch more, e.g. "/adrien" or "/hot/electro". */
  path?: string;
  /** "after" = cursor by post id (user posts), "skip" = offset (hot). */
  paging?: "after" | "skip";
  initialHasMore?: boolean;
  pageSize?: number;
  showPoster?: boolean;
  showRank?: boolean;
};

export default function TrackList({
  initial,
  path,
  paging,
  initialHasMore,
  pageSize = 30,
  showPoster = true,
  showRank = false,
}: Props) {
  const [tracks, setTracks] = useState(initial);
  const [hasMore, setHasMore] = useState(
    initialHasMore ?? (paging ? initial.length >= pageSize : false)
  );
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const { playList, current, playing, togglePlay } = usePlayer();

  async function loadMore() {
    if (!path || !paging) return;
    setLoading(true);
    setErr(null);
    try {
      const qs = new URLSearchParams({ path, limit: String(pageSize) });
      if (paging === "after") qs.set("after", tracks[tracks.length - 1].id);
      else qs.set("skip", String(tracks.length));
      const res = await fetch(`/api/whyd?${qs}`);
      if (!res.ok) throw new Error();
      const data: { tracks: Track[]; hasMore?: boolean } = await res.json();
      const seen = new Set(tracks.map((t) => t.id));
      const fresh = data.tracks.filter((t) => !seen.has(t.id));
      setTracks((t) => [...t, ...fresh]);
      setHasMore(data.hasMore ?? data.tracks.length >= pageSize);
    } catch {
      setErr("Couldn't load more tracks. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  if (tracks.length === 0) return <p className="empty">No tracks here yet.</p>;

  return (
    <div>
      <div className="list-actions">
        <button className="btn primary" onClick={() => playList(tracks, 0)}>
          ▶ Play all
        </button>
        <button
          className="btn"
          onClick={() => {
            const shuffled = [...tracks].sort(() => Math.random() - 0.5);
            playList(shuffled, 0);
          }}
        >
          ⤮ Shuffle
        </button>
        <span className="muted">{tracks.length} tracks loaded</span>
      </div>

      <ol className="tracks">
        {tracks.map((t, i) => {
          const { artist, title } = splitName(t.name);
          const isCurrent = current?.id === t.id;
          const src = sourceOf(t.eId);
          return (
            <li key={t.id} className={`track ${isCurrent ? "is-current" : ""}`}>
              <button
                className="track-hit"
                onClick={() => (isCurrent ? togglePlay() : playList(tracks, i))}
                aria-label={`Play ${t.name}`}
              >
                {showRank && <span className="rank">{i + 1}</span>}
                <span className="thumb-wrap">
                  {t.img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.img} alt="" loading="lazy" className="thumb" />
                  ) : (
                    <span className="thumb" />
                  )}
                  <span className="thumb-play">{isCurrent && playing ? "❚❚" : "▶"}</span>
                </span>
                <span className="track-meta">
                  <span className="track-title">{title}</span>
                  <span className="track-artist">{artist ?? " "}</span>
                </span>
              </button>
              <span className="track-side">
                {showPoster && t.uNm && t.uId && (
                  <Link className="poster" href={`/u/${t.uId}`}>
                    {t.uNm}
                  </Link>
                )}
                {!!t.loves && <span className="stat" title="Likes">♥ {t.loves}</span>}
                {!!t.reposts && <span className="stat" title="Reposts">↻ {t.reposts}</span>}
                <span className={`src src-${src}`}>{SOURCE_LABEL[src]}</span>
              </span>
              {t.text && <p className="track-text">“{t.text}”</p>}
            </li>
          );
        })}
      </ol>

      {err && <p className="error">{err}</p>}
      {hasMore && (
        <div className="more">
          <button className="btn" onClick={loadMore} disabled={loading}>
            {loading ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}
