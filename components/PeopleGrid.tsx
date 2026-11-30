import Link from "next/link";
import { avatarUrl, profileHref, type Person, type UserRef } from "@/lib/whyd";

export function fmt(n: number) {
  if (n >= 10000) return `${Math.round(n / 1000)}k`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

/** Ranked list with stats (People page). */
export function PeopleRanked({ people }: { people: Person[] }) {
  return (
    <ol className="people">
      {people.map((p, i) => (
        <li key={p.id}>
          <Link href={profileHref(p)} className="person">
            <span className="rank">{i + 1}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.img} alt="" loading="lazy" className="person-av" />
            <span className="person-meta">
              <span className="person-name">{p.name}</span>
              <span className="person-sub">
                {p.handle ? `@${p.handle}` : "no handle"}
                {p.loc && <> · {p.loc}</>}
              </span>
            </span>
            <span className="person-stats">
              <span title="Followers">
                <b>{fmt(p.followers)}</b> followers
              </span>
              <span className="hide-mobile" title="Posts">
                <b>{fmt(p.posts)}</b> posts
              </span>
              <span className="hide-mobile" title="Playlists">
                <b>{p.playlists}</b> playlists
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** Simple avatar grid (followers / following). */
export function PeopleGrid({ people }: { people: UserRef[] }) {
  return (
    <div className="people-grid">
      {people.map((u) => (
        <Link key={u.id} href={`/u/${u.id}`} className="pg-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={avatarUrl(u.id)} alt="" loading="lazy" />
          <span>{u.name}</span>
        </Link>
      ))}
    </div>
  );
}
