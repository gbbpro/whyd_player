"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * One box for everything:
 *   "radiohead"                 → search tracks & playlists
 *   "@adrien" or openwhyd URL   → open that user's profile
 */
export default function UserSearch() {
  const [q, setQ] = useState("");
  const router = useRouter();
  return (
    <form
      className="usersearch"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const v = q.trim();
        if (!v) return;
        const url = v.match(/^(?:https?:\/\/)?(?:www\.)?openwhyd\.org\/(.+)$/i);
        if (url) {
          router.push(`/u/${encodeURIComponent(url[1].split(/[/?#]/)[0])}`);
        } else if (v.startsWith("@")) {
          router.push(`/u/${encodeURIComponent(v.slice(1).split(/[/?#\s]/)[0])}`);
        } else {
          router.push(`/search?q=${encodeURIComponent(v)}`);
        }
      }}
    >
      <span className="at" aria-hidden>
        ⌕
      </span>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Artist, track, or @user"
        aria-label="Search artists and tracks, or @username for a profile"
        autoCapitalize="off"
        spellCheck={false}
      />
      <button type="submit">Search</button>
    </form>
  );
}
