"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Media from "./Media";
import { usePlayer } from "./PlayerContext";
import { sourceOf, SOURCE_LABEL, splitName, trackUrl } from "@/lib/whyd";

export default function PlayerBar() {
  const { current, queue, index, playing, next, prev, togglePlay, setPlaying, stop } = usePlayer();
  const [expanded, setExpanded] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => setError(false), [current?.id]);

  // Unavailable track (deleted video, embedding disabled…): note it and move on.
  const onError = useCallback(() => {
    setError(true);
    setTimeout(next, 1500);
  }, [next]);

  useEffect(() => {
    if (!current) return;
    const { artist, title } = splitName(current.name);
    document.title = `▶ ${title}${artist ? " · " + artist : ""} — Whyd Radio`;
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title,
        artist: artist ?? current.uNm ?? "",
        artwork: current.img ? [{ src: current.img }] : [],
      });
      navigator.mediaSession.setActionHandler("nexttrack", next);
      navigator.mediaSession.setActionHandler("previoustrack", prev);
    }
  }, [current, next, prev]);

  if (!current) return null;
  const { artist, title } = splitName(current.name);
  const src = sourceOf(current.eId);
  const ext = trackUrl(current.eId);

  return (
    <>
      <div className={`media-dock ${expanded ? "is-open" : "is-mini"}`}>
        <Media
          track={current}
          playing={playing}
          onEnded={next}
          onError={onError}
          onPlayingChange={setPlaying}
        />
        {error && <div className="media-error">Unavailable — skipping…</div>}
      </div>

      <div className="playerbar" role="region" aria-label="Player">
        <div className="pb-track">
          {current.img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={current.img} alt="" className="pb-thumb" />
          ) : (
            <div className="pb-thumb" />
          )}
          <div className="pb-meta">
            <div className="pb-title" title={current.name}>
              {title}
            </div>
            <div className="pb-sub">
              {artist && <span>{artist}</span>}
              {current.uNm && current.uId && (
                <>
                  {artist && <span className="dot">·</span>}
                  <Link href={`/u/${current.uId}`}>posted by {current.uNm}</Link>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="pb-controls">
          <button onClick={prev} disabled={index <= 0} aria-label="Previous" className="icon-btn">
            ⏮
          </button>
          <button onClick={togglePlay} aria-label={playing ? "Pause" : "Play"} className="icon-btn play">
            {playing ? "❚❚" : "▶"}
          </button>
          <button onClick={next} disabled={index >= queue.length - 1} aria-label="Next" className="icon-btn">
            ⏭
          </button>
        </div>

        <div className="pb-right">
          <span className="pb-count">
            {index + 1} / {queue.length}
          </span>
          {ext && (
            <a href={ext} target="_blank" rel="noreferrer" className="chip small">
              {SOURCE_LABEL[src]} ↗
            </a>
          )}
          <button className="chip small" onClick={() => setExpanded((e) => !e)}>
            {expanded ? "Shrink video" : "Show video"}
          </button>
          <button className="icon-btn" onClick={stop} aria-label="Close player">
            ✕
          </button>
        </div>
      </div>
    </>
  );
}
