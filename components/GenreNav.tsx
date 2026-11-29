import Link from "next/link";
import { GENRES } from "@/lib/whyd";

export default function GenreNav({ active }: { active?: string }) {
  return (
    <nav className="genres" aria-label="Genres">
      <Link href="/" className={`chip ${!active ? "is-active" : ""}`}>
        All
      </Link>
      {GENRES.map((g) => (
        <Link key={g} href={`/hot/${g}`} className={`chip ${active === g ? "is-active" : ""}`}>
          {g}
        </Link>
      ))}
    </nav>
  );
}
