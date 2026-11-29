"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { Track } from "@/lib/whyd";

type PlayerState = {
  queue: Track[];
  index: number;
  current?: Track;
  playing: boolean;
  playList: (tracks: Track[], index: number) => void;
  next: () => void;
  prev: () => void;
  setPlaying: (p: boolean) => void;
  togglePlay: () => void;
  stop: () => void;
};

const Ctx = createContext<PlayerState | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<Track[]>([]);
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);

  const playList = useCallback((tracks: Track[], i: number) => {
    setQueue(tracks);
    setIndex(i);
    setPlaying(true);
  }, []);

  const next = useCallback(() => {
    setIndex((i) => {
      if (i + 1 < queue.length) return i + 1;
      setPlaying(false);
      return i;
    });
  }, [queue.length]);

  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);
  const togglePlay = useCallback(() => setPlaying((p) => !p), []);
  const stop = useCallback(() => {
    setQueue([]);
    setIndex(-1);
    setPlaying(false);
  }, []);

  const value = useMemo<PlayerState>(
    () => ({
      queue,
      index,
      current: queue[index],
      playing,
      playList,
      next,
      prev,
      setPlaying,
      togglePlay,
      stop,
    }),
    [queue, index, playing, playList, next, prev, togglePlay, stop]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePlayer() {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePlayer must be used inside PlayerProvider");
  return v;
}
