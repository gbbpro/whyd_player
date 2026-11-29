"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Keeps the screen on while `active` is true (Screen Wake Lock API).
 * The browser drops the lock whenever the page is hidden, so it is
 * re-requested when the page becomes visible again.
 */
export function useWakeLock(active: boolean) {
  const lock = useRef<WakeLockSentinel | null>(null);
  const [supported, setSupported] = useState(false);
  const [held, setHeld] = useState(false);

  useEffect(() => setSupported(typeof navigator !== "undefined" && "wakeLock" in navigator), []);

  useEffect(() => {
    if (!supported) return;
    let cancelled = false;

    async function acquire() {
      if (cancelled || lock.current || document.visibilityState !== "visible") return;
      try {
        const l = await navigator.wakeLock.request("screen");
        if (cancelled) {
          l.release();
          return;
        }
        lock.current = l;
        setHeld(true);
        l.addEventListener("release", () => {
          lock.current = null;
          setHeld(false);
        });
      } catch {
        setHeld(false); // e.g. battery saver, or not allowed in this context
      }
    }

    function release() {
      lock.current?.release().catch(() => {});
      lock.current = null;
      setHeld(false);
    }

    const onVisible = () => {
      if (document.visibilityState === "visible" && active) acquire();
    };

    if (active) acquire();
    else release();

    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [active, supported]);

  // Release on unmount.
  useEffect(() => () => void lock.current?.release().catch(() => {}), []);

  return { supported, held };
}
