"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function UserSearch({ big = false }: { big?: boolean }) {
  const [q, setQ] = useState("");
  const router = useRouter();
  return (
    <form
      className={`usersearch ${big ? "big" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        // Accept "adrien", "@adrien" or a full openwhyd.org URL.
        const h = q
          .trim()
          .replace(/^https?:\/\/(www\.)?openwhyd\.org\//, "")
          .replace(/^@/, "")
          .split(/[/?#]/)[0];
        if (h) router.push(`/u/${encodeURIComponent(h)}`);
      }}
    >
      <span className="at">openwhyd.org/</span>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="username"
        aria-label="Openwhyd username"
        autoCapitalize="off"
        spellCheck={false}
      />
      <button type="submit">Open</button>
    </form>
  );
}
