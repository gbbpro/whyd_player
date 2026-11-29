import { notFound } from "next/navigation";
import GenreNav from "@/components/GenreNav";
import TrackList from "@/components/TrackList";
import ExportMenu from "@/components/ExportMenu";
import { GENRES, getHot } from "@/lib/whyd";

export const revalidate = 300;

export function generateStaticParams() {
  return GENRES.map((genre) => ({ genre }));
}

export async function generateMetadata({ params }: { params: Promise<{ genre: string }> }) {
  const { genre } = await params;
  return { title: `Hot ${genre} — Whyd Radio` };
}

export default async function HotGenre({ params }: { params: Promise<{ genre: string }> }) {
  const { genre } = await params;
  if (!(GENRES as readonly string[]).includes(genre)) notFound();

  let hot: Awaited<ReturnType<typeof getHot>> | null = null;
  try {
    hot = await getHot(genre, 30);
  } catch {
    hot = null;
  }

  return (
    <>
      <section className="hero compact">
        <p className="eyebrow">Hot on Openwhyd</p>
        <h1 className="genre-title">{genre}</h1>
      </section>
      <GenreNav active={genre} />
      <div className="section-head">
        <h2>Top {genre} tracks</h2>
        <ExportMenu path={`/hot/${genre}`} />
      </div>
      {hot ? (
        <TrackList
          key={genre}
          initial={hot.tracks}
          path={`/hot/${genre}`}
          paging="skip"
          initialHasMore={hot.hasMore}
          showRank
        />
      ) : (
        <p className="error">Openwhyd didn&apos;t answer. Refresh in a moment.</p>
      )}
    </>
  );
}
