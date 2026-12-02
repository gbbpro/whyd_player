"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Media from "./Media";
import { usePlayer } from "./PlayerContext";
import { useWakeLock } from "./useWakeLock";
import { sourceOf, SOURCE_LABEL, splitName, trackUrl } from "@/lib/whyd";

type View = "video" | "mini" | "audio";
const VIEWS: View[] = ["video", "mini", "audio"];
const VIEW_LABEL: Record<View, string> = { video: "Video", mini: "Mini", audio: "Audio only" };
const VIEW_ICON: Record<View, string> = { video: "▣", mini: "▫", audio: "♫" };

function usePersisted<T extends string | boolean>(key: string, initial: T) {
  const [v, setV] = useState<T>(initial);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) setV(JSON.parse(raw));
    } catch {}
  }, [key]);
  const set = useCallback(
    (next: T) => {
      setV(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {}
    },
    [key]
  );
  return [v, set] as const;
}

export default function PlayerBar() {
  const { current, queue, index, playing, next, prev, togglePlay, setPlaying, stop } = usePlayer();
  const [view, setView] = usePersisted<View>("wr.view", "video");
  const [keepAwake, setKeepAwake] = usePersisted<boolean>("wr.keepAwake", true);
  const [error, setError] = useState(false);
  const wake = useWakeLock(!!current && playing && keepAwake);

  useEffect(() => setError(false), [current?.id]);

  // Phones pause embedded players when the app goes to the background (YouTube
  // only allows background play in its own app for Premium members). Ignore
  // those forced pauses, then pick the music back up when the app is in front again.
  const [resumeTick, setResumeTick] = useState(0);
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") setResumeTick((t) => t + 1);
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onVisible);
    };
  }, []);
  const onPlayingChange = useCallback(
    (p: boolean) => {
      if (!p && document.visibilityState === "hidden") return; // forced pause, not the user
      setPlaying(p);
    },
    [setPlaying]
  );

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
      navigator.mediaSession.setActionHandler("play", () => setPlaying(true));
      navigator.mediaSession.setActionHandler("pause", () => setPlaying(false));
    }
  }, [current, next, prev, setPlaying]);

  if (!current) return null;
  const { artist, title } = splitName(current.name);
  const src = sourceOf(current.eId);
  const ext = trackUrl(current.eId);
  const nextView = VIEWS[(VIEWS.indexOf(view) + 1) % VIEWS.length];

  return (
    <>
      <div className={`media-dock is-${view}`} aria-hidden={view === "audio"}>
        <Media
          track={current}
          playing={playing}
          onEnded={next}
          onError={onError}
          onPlayingChange={onPlayingChange}
          resumeTick={resumeTick}
        />
        {error && <div className="media-error">Unavailable — skipping…</div>}
      </div>

      <div className="playerbar" role="region" aria-label="Player">
        <div className="pb-track">
          <button
            className="pb-thumb-btn"
            onClick={() => setView(view === "audio" ? "video" : "audio")}
            title={view === "audio" ? "Show video" : "Audio only"}
          >
            {current.img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={current.img} alt="" className="pb-thumb" />
            ) : (
              <span className="pb-thumb" />
            )}
          </button>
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
            <a href={ext} target="_blank" rel="noreferrer" className="chip small hide-mobile">
              {SOURCE_LABEL[src]} ↗
            </a>
          )}
          <div className="seg" role="group" aria-label="Player size">
            {VIEWS.map((v) => (
              <button
                key={v}
                className={`seg-btn ${view === v ? "is-on" : ""}`}
                onClick={() => setView(v)}
                aria-pressed={view === v}
                title={VIEW_LABEL[v]}
              >
                <span aria-hidden>{VIEW_ICON[v]}</span>
                <span className="seg-label">{VIEW_LABEL[v]}</span>
              </button>
            ))}
          </div>
          <button
            className="icon-btn seg-cycle"
            onClick={() => setView(nextView)}
            aria-label={`Player size: ${VIEW_LABEL[view]}. Switch to ${VIEW_LABEL[nextView]}`}
            title={`Switch to ${VIEW_LABEL[nextView]}`}
          >
            {VIEW_ICON[view]}
          </button>
          {wake.supported && (
            <button
              className={`icon-btn wake ${keepAwake ? "is-on" : ""}`}
              onClick={() => setKeepAwake(!keepAwake)}
              aria-pressed={keepAwake}
              aria-label={keepAwake ? "Keep screen on: on" : "Keep screen on: off"}
              title={
                keepAwake
                  ? wake.held
                    ? "Screen stays on while playing (tap to turn off)"
                    : "Screen will stay on while playing"
                  : "Keep screen on while playing"
              }
            >
              ☀
            </button>
          )}
          <button className="icon-btn" onClick={stop} aria-label="Close player">
            ✕
          </button>
        </div>
      </div>
    </>
  );
}
