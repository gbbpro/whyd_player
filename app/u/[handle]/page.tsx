import Link from "next/link";
import { notFound } from "next/navigation";
import TrackList from "@/components/TrackList";
import ExportMenu from "@/components/ExportMenu";
import { getPerson, getPlaylists, getUserInfo, getUserPosts, userBase, WHYD } from "@/lib/whyd";
import { fmt } from "@/components/PeopleGrid";

export const revalidate = 300;

type P = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: P) {
  const { handle } = await params;
  const info = await getUserInfo(decodeURIComponent(handle));
  return { title: `${info?.name ?? handle} — Whyd Radio` };
}

export default async function UserPage({ params }: P) {
  const handle = decodeURIComponent((await params).handle);
  if (!/^[a-z0-9_.-]+$/i.test(handle)) notFound();

  const [info, postsRes, playlists] = await Promise.all([
    getUserInfo(handle),
    getUserPosts(handle, 30).catch(() => null),
    getPlaylists(handle),
  ]);

  if (!info && (!postsRes || postsRes.tracks.length === 0)) {
    return (
      <section className="hero compact">
        <p className="eyebrow">Not found</p>
        <h1>No Openwhyd user called “{handle}”.</h1>
        <p className="lede">
          Check the spelling. It&apos;s the bit after <code>openwhyd.org/</code> in their profile URL.
        </p>
      </section>
    );
  }

  const name = info?.name ?? postsRes?.tracks[0]?.uNm ?? handle;
  const uid = info?._id ?? postsRes?.tracks[0]?.uId;
  // Prefer the vanity handle for links when we have one.
  const slug = info?.handle ?? handle;
  const base = userBase(slug);
  const person = uid ? await getPerson(uid) : null;

  return (
    <>
      <section className="profile">
        {uid && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="avatar" src={`${WHYD}/img/user/${uid}`} alt="" />
        )}
        <div>
          <p className="eyebrow">Openwhyd profile</p>
          <h1>{name}</h1>
          {person?.loc && <p className="muted small profile-loc">{person.loc}</p>}
          {person && (
            <p className="profile-stats">
              <Link href={`/u/${slug}/followers`}>
                <b>{fmt(person.followers)}</b> followers
              </Link>
              <Link href={`/u/${slug}/following`}>
                <b>{fmt(person.following)}</b> following
              </Link>
              <span>
                <b>{fmt(person.posts)}</b> posts
              </span>
              <span>
                <b>{fmt(person.likes)}</b> likes
              </span>
            </p>
          )}
          {person?.bio && <p className="profile-bio">{person.bio}</p>}
          <p className="muted small">
            <a href={`${WHYD}${base}`} target="_blank" rel="noreferrer">
              openwhyd.org{base} ↗
            </a>
            {playlists.length > 0 && <> · {playlists.length} playlists</>}
          </p>
        </div>
      </section>

      {playlists.length > 0 && (
        <>
          <div className="section-head">
            <h2>Playlists</h2>
          </div>
          <div className="playlists">
            {playlists.map((pl) => (
              <Link key={pl.id} href={`/u/${slug}/playlist/${pl.id}`} className="pl-card">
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

      <div className="section-head">
        <h2>Latest posts</h2>
        <ExportMenu path={base} />
      </div>
      {postsRes ? (
        <TrackList initial={postsRes.tracks} path={base} paging="after" showPoster={false} />
      ) : (
        <p className="error">Openwhyd didn&apos;t answer. Refresh in a moment.</p>
      )}
    </>
  );
}
