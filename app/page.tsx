import Link from "next/link";
import GenreNav from "@/components/GenreNav";
import TrackList from "@/components/TrackList";
import ExportMenu from "@/components/ExportMenu";
import { getHot } from "@/lib/whyd";

export const revalidate = 300;

const FEATURED = ["adrien"];

export default async function Home() {
  let hot: Awaited<ReturnType<typeof getHot>> | null = null;
  try {
    hot = await getHot(undefined, 30);
  } catch {
    hot = null;
  }

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Openwhyd, on air</p>
        <h1>
          What the crate-diggers
          <br />
          are spinning right now.
        </h1>
        <p className="lede">
          The Openwhyd community&apos;s hot list. Search any artist or track, dig into people&apos;s playlists,
          play them back to back, and export them.
        </p>
        <p className="muted small">
          Try{" "}
          {FEATURED.map((h) => (
            <Link key={h} href={`/u/${h}`}>
              @{h}
            </Link>
          ))}{" "}
          or search for an artist up top.
        </p>
      </section>

      <GenreNav />

      <div className="section-head">
        <h2>Hot right now</h2>
        <ExportMenu path="/hot" />
      </div>
      {hot ? (
        <TrackList initial={hot.tracks} path="/hot" paging="skip" initialHasMore={hot.hasMore} showRank />
      ) : (
        <p className="error">Openwhyd didn&apos;t answer. Refresh in a moment.</p>
      )}
    </>
  );
}
