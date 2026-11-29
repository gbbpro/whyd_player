import Link from "next/link";
import { GENRES } from "@/lib/whyd";

/** Genre shortcuts. Openwhyd has no working genre feed, so each one is a search. */
export default function GenreNav({ active }: { active?: string }) {
  return (
    <nav className="genres" aria-label="Genres">
      <Link href="/" className={`chip ${!active ? "is-active" : ""}`}>
        Hot
      </Link>
      {GENRES.map((g) => (
        <Link
          key={g}
          href={`/search?q=${encodeURIComponent(g)}`}
          className={`chip ${active === g ? "is-active" : ""}`}
        >
          {g}
        </Link>
      ))}
    </nav>
  );
}
