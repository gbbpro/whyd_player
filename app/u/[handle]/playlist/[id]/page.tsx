import Link from "next/link";
import { notFound } from "next/navigation";
import TrackList from "@/components/TrackList";
import ExportMenu from "@/components/ExportMenu";
import { getPlaylists, getPlaylistTracks, getUserInfo, userBase, WHYD } from "@/lib/whyd";

export const revalidate = 300;

type P = { params: Promise<{ handle: string; id: string }> };

export async function generateMetadata({ params }: P) {
  const { handle, id } = await params;
  const pls = await getPlaylists(decodeURIComponent(handle));
  const pl = pls.find((p) => p.id === id);
  return { title: `${pl?.name ?? "Playlist"} — Whyd Radio` };
}

export default async function PlaylistPage({ params }: P) {
  const p = await params;
  const handle = decodeURIComponent(p.handle);
  if (!/^[a-z0-9_.-]+$/i.test(handle) || !/^\d+$/.test(p.id)) notFound();

  const [info, playlists, res] = await Promise.all([
    getUserInfo(handle),
    getPlaylists(handle),
    getPlaylistTracks(handle, p.id, 500).catch(() => null),
  ]);
  const pl = playlists.find((x) => x.id === p.id);
  const owner = info?.name ?? res?.tracks[0]?.uNm ?? handle;
  const base = `${userBase(handle)}/playlist/${p.id}`;

  return (
    <>
      <section className="profile">
        {pl?.img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="avatar square" src={pl.img} alt="" />
        )}
        <div>
          <p className="eyebrow">Playlist</p>
          <h1>{pl?.name ?? `Playlist #${p.id}`}</h1>
          <p className="muted">
            by <Link href={`/u/${handle}`}>{owner}</Link>
            {pl && <> · {pl.nbTracks} tracks</>} ·{" "}
            <a href={`${WHYD}${base}`} target="_blank" rel="noreferrer">
              on Openwhyd ↗
            </a>
          </p>
        </div>
      </section>

      <div className="section-head">
        <h2>Tracks</h2>
        <ExportMenu path={base} />
      </div>
      {res ? (
        <TrackList initial={res.tracks} showPoster={false} />
      ) : (
        <p className="error">Couldn&apos;t load this playlist.</p>
      )}
    </>
  );
}
