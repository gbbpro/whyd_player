import Link from "next/link";
import GenreNav from "@/components/GenreNav";
import TrackList from "@/components/TrackList";
import { search } from "@/lib/whyd";

type P = { searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ searchParams }: P) {
  const { q } = await searchParams;
  return { title: q ? `“${q}” — Whyd Radio` : "Search — Whyd Radio" };
}

export default async function SearchPage({ searchParams }: P) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 100);

  if (!q) {
    return (
      <>
        <section className="hero compact">
          <p className="eyebrow">Search</p>
          <h1>Find an artist, track or playlist.</h1>
          <p className="lede">Use the box up top, or start with a genre.</p>
        </section>
        <GenreNav />
      </>
    );
  }

  let res: Awaited<ReturnType<typeof search>> | null = null;
  try {
    res = await search(q);
  } catch {
    res = null;
  }

  const handleLike = /^[a-z0-9_.-]+$/i.test(q);

  return (
    <>
      <section className="hero compact">
        <p className="eyebrow">Search results</p>
        <h1>“{q}”</h1>
        {handleLike && (
          <p className="muted small">
            Looking for a person? Try the profile <Link href={`/u/${q}`}>@{q}</Link>.
          </p>
        )}
      </section>
      <GenreNav active={q.toLowerCase()} />

      {!res ? (
        <p className="error">Openwhyd didn&apos;t answer. Try again in a moment.</p>
      ) : res.tracks.length === 0 && res.playlists.length === 0 ? (
        <p className="empty">Nothing on Openwhyd matches “{q}”. Try fewer words or a different spelling.</p>
      ) : (
        <>
          {res.playlists.length > 0 && (
            <>
              <div className="section-head">
                <h2>Playlists</h2>
                <span className="muted small">{res.playlists.length} found</span>
              </div>
              <div className="playlists">
                {res.playlists.map((pl) => (
                  <Link key={pl.href} href={pl.href} className="pl-card">
                    {pl.img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={pl.img} alt="" loading="lazy" />
                    ) : (
                      <span className="pl-ph" />
                    )}
                    <span className="pl-name">{pl.name}</span>
                    <span className="pl-count">{pl.nbTracks} tracks</span>
                  </Link>
                ))}
              </div>
            </>
          )}

          {res.tracks.length > 0 && (
            <>
              <div className="section-head">
                <h2>Tracks</h2>
                <span className="muted small">top {res.tracks.length} matches</span>
              </div>
              <TrackList key={q} initial={res.tracks} />
            </>
          )}
        </>
      )}
    </>
  );
}
