import Link from "next/link";
import { notFound } from "next/navigation";
import { PeopleGrid } from "@/components/PeopleGrid";
import { getFollows, getPerson, getUserInfo } from "@/lib/whyd";

const PAGE = 60;

export default async function FollowsPage({
  handle,
  kind,
  page,
}: {
  handle: string;
  kind: "followers" | "following";
  page: number;
}) {
  if (!/^[a-z0-9_.-]+$/i.test(handle)) notFound();
  const info = await getUserInfo(handle);
  const uId = info?._id ?? (/^[a-f0-9]{24}$/i.test(handle) ? handle : null);
  if (!uId) notFound();

  const [person, list] = await Promise.all([
    getPerson(uId),
    getFollows(uId, kind, (page - 1) * PAGE, PAGE),
  ]);
  const name = person?.name ?? info?.name ?? handle;
  const total = kind === "followers" ? person?.followers : person?.following;
  const base = `/u/${handle}/${kind}`;

  return (
    <>
      <section className="hero compact">
        <p className="eyebrow">
          <Link href={`/u/${handle}`}>← {name}</Link>
        </p>
        <h1>{kind === "followers" ? `Following ${name}` : `${name} follows`}</h1>
        {total !== undefined && (
          <p className="muted">
            {total.toLocaleString()} {kind === "followers" ? "followers" : "people"}
          </p>
        )}
      </section>

      <nav className="genres">
        <Link href={`/u/${handle}/followers`} className={`chip ${kind === "followers" ? "is-active" : ""}`}>
          Followers
        </Link>
        <Link href={`/u/${handle}/following`} className={`chip ${kind === "following" ? "is-active" : ""}`}>
          Following
        </Link>
      </nav>

      {list.length ? <PeopleGrid people={list} /> : <p className="empty">Nobody here.</p>}

      <div className="more pager">
        {page > 1 && (
          <Link className="btn" href={page === 2 ? base : `${base}?page=${page - 1}`}>
            ← Previous
          </Link>
        )}
        {list.length === PAGE && (
          <Link className="btn" href={`${base}?page=${page + 1}`}>
            Next →
          </Link>
        )}
      </div>
    </>
  );
}
