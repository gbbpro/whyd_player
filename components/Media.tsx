"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from "react";
import { soundcloudUrls, sourceOf, trackUrl, SOURCE_LABEL, type Track } from "@/lib/whyd";

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
    SC?: any;
  }
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("load failed " + src));
    document.head.appendChild(s);
  });
}

let ytReady: Promise<any> | null = null;
function loadYT(): Promise<any> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!ytReady) {
    ytReady = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        resolve(window.YT);
      };
      loadScript("https://www.youtube.com/iframe_api");
    });
  }
  return ytReady;
}

type Props = {
  track: Track;
  playing: boolean;
  onEnded: () => void;
  onError: () => void;
  onPlayingChange: (p: boolean) => void;
  /** Bumped when the app comes back to the foreground, to re-apply play/pause. */
  resumeTick?: number;
};

export default function Media(props: Props) {
  const src = sourceOf(props.track.eId);
  switch (src) {
    case "yt":
      return <YouTube {...props} />;
    case "sc":
      return <SoundCloud {...props} />;
    case "vi":
      return <Vimeo {...props} />;
    case "dm":
      return <IframeEmbed src={`https://www.dailymotion.com/embed/video/${id(props.track)}?autoplay=1`} />;
    case "fi":
      return <AudioFile {...props} />;
    default:
      return <Unsupported {...props} />;
  }
}

function id(t: Track) {
  return t.eId.replace(/^\/[a-z]{2}\//, "").split("#")[0];
}

/* ---------------- YouTube ---------------- */

function YouTube({ track, playing, onEnded, onError, onPlayingChange, resumeTick }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<any>(null);
  const cb = useRef({ onEnded, onError, onPlayingChange });
  cb.current = { onEnded, onError, onPlayingChange };
  const vid = id(track);

  useEffect(() => {
    let cancelled = false;
    loadYT().then((YT) => {
      if (cancelled || !host.current) return;
      if (player.current) {
        player.current.loadVideoById(vid);
        return;
      }
      const el = document.createElement("div");
      host.current.appendChild(el);
      player.current = new YT.Player(el, {
        videoId: vid,
        width: "100%",
        height: "100%",
        playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onStateChange: (e: any) => {
            if (e.data === 0) cb.current.onEnded();
            if (e.data === 1) cb.current.onPlayingChange(true);
            if (e.data === 2) cb.current.onPlayingChange(false);
          },
          onError: () => cb.current.onError(),
        },
      });
    });
    return () => {
      cancelled = true;
    };
  }, [vid]);

  useEffect(() => {
    const p = player.current;
    if (!p?.getPlayerState) return;
    const state = p.getPlayerState();
    if (playing && state !== 1 && state !== 3) p.playVideo();
    if (!playing && state === 1) p.pauseVideo();
  }, [playing, resumeTick]);

  useEffect(
    () => () => {
      player.current?.destroy?.();
      player.current = null;
    },
    []
  );

  return <div ref={host} className="media-frame" />;
}

/* ---------------- SoundCloud ---------------- */

function SoundCloud({ track, playing, onEnded, onError, onPlayingChange, resumeTick }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const widget = useRef<any>(null);
  const playingRef = useRef(playing);
  playingRef.current = playing;
  const cb = useRef({ onEnded, onError, onPlayingChange });
  cb.current = { onEnded, onError, onPlayingChange };

  // Try the stable track id first, then the permalink; skip the track if neither loads.
  const candidates = (() => {
    const u = soundcloudUrls(track.eId);
    return [u.api, u.permalink].filter((x): x is string => !!x);
  })();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => setAttempt(0), [track.id]);
  const url = candidates[attempt];
  const src = url
    ? `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&auto_play=true&visual=true&show_comments=false&show_teaser=false&show_artwork=true`
    : "";

  useEffect(() => {
    if (!src) {
      cb.current.onError();
      return;
    }
    let alive = true;
    let ready = false;
    const fail = () => {
      if (!alive) return;
      alive = false;
      if (attempt + 1 < candidates.length) setAttempt(attempt + 1);
      else cb.current.onError();
    };
    // If the widget never becomes ready, the URL was rejected.
    const timer = setTimeout(() => !ready && fail(), 12000);

    loadScript("https://w.soundcloud.com/player/api.js").then(() => {
      if (!alive || !frame.current || !window.SC) return;
      const w = window.SC.Widget(frame.current);
      widget.current = w;
      const E = window.SC.Widget.Events;
      w.bind(E.FINISH, () => alive && cb.current.onEnded());
      w.bind(E.PLAY, () => alive && cb.current.onPlayingChange(true));
      w.bind(E.PAUSE, () => alive && cb.current.onPlayingChange(false));
      w.bind(E.ERROR, fail);
      w.bind(E.READY, () => {
        ready = true;
        // A "ready" widget with no sound means SoundCloud couldn't resolve the URL.
        w.getCurrentSound((sound: any) => {
          if (!alive) return;
          if (!sound) return fail();
          if (playingRef.current) w.play();
        });
      });
    });
    return () => {
      alive = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  useEffect(() => {
    const w = widget.current;
    if (!w) return;
    if (playing) w.play();
    else w.pause();
  }, [playing, resumeTick]);

  if (!src) return <div className="media-frame" />;
  return <iframe key={src} ref={frame} className="media-frame" src={src} allow="autoplay" title="SoundCloud" />;
}

/* ---------------- Vimeo ---------------- */

function Vimeo({ track, playing, onEnded, onPlayingChange, resumeTick }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const cb = useRef({ onEnded, onPlayingChange });
  cb.current = { onEnded, onPlayingChange };
  const vid = id(track);

  useEffect(() => {
    const post = (msg: object) =>
      frame.current?.contentWindow?.postMessage(JSON.stringify(msg), "https://player.vimeo.com");
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== "https://player.vimeo.com") return;
      let d: any;
      try {
        d = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      if (d.event === "ready") {
        ["ended", "play", "pause"].forEach((ev) => post({ method: "addEventListener", value: ev }));
      }
      if (d.event === "ended") cb.current.onEnded();
      if (d.event === "play") cb.current.onPlayingChange(true);
      if (d.event === "pause") cb.current.onPlayingChange(false);
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [vid]);

  useEffect(() => {
    frame.current?.contentWindow?.postMessage(
      JSON.stringify({ method: playing ? "play" : "pause" }),
      "https://player.vimeo.com"
    );
  }, [playing, resumeTick]);

  return (
    <iframe
      key={vid}
      ref={frame}
      className="media-frame"
      src={`https://player.vimeo.com/video/${vid}?autoplay=1&api=1`}
      allow="autoplay; fullscreen"
      title="Vimeo"
    />
  );
}

/* ---------------- Files & fallbacks ---------------- */

function AudioFile({ track, playing, onEnded, onError, onPlayingChange, resumeTick }: Props) {
  const ref = useRef<HTMLAudioElement>(null);
  const src = track.eId.slice(4).replace(/^http:/, "https:");
  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    if (playing) a.play().catch(() => onPlayingChange(false));
    else a.pause();
  }, [playing, src, onPlayingChange, resumeTick]);
  return (
    <div className="media-frame media-audio">
      <audio
        ref={ref}
        src={src}
        autoPlay
        controls
        onEnded={onEnded}
        onError={onError}
        onPlay={() => onPlayingChange(true)}
        onPause={() => onPlayingChange(false)}
      />
    </div>
  );
}

function IframeEmbed({ src }: { src: string }) {
  return <iframe key={src} className="media-frame" src={src} allow="autoplay; fullscreen" title="Player" />;
}

function Unsupported({ track, onEnded }: Props) {
  const url = trackUrl(track.eId);
  const label = SOURCE_LABEL[sourceOf(track.eId)];
  const [left, setLeft] = useState(6);
  useEffect(() => {
    setLeft(6);
    const t = setInterval(() => setLeft((n) => n - 1), 1000);
    return () => clearInterval(t);
  }, [track.id]);
  useEffect(() => {
    if (left <= 0) onEnded();
  }, [left, onEnded]);
  return (
    <div className="media-frame media-unsupported">
      <p>{label} tracks can&apos;t play in here.</p>
      {url && (
        <a href={url} target="_blank" rel="noreferrer" className="btn">
          Open on {label} ↗
        </a>
      )}
      <p className="muted">Skipping in {Math.max(left, 0)}s…</p>
    </div>
  );
}
