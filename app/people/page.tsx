import { PeopleRanked } from "@/components/PeopleGrid";
import { getTopPeople } from "@/lib/whyd";

// Rebuilt at most every 6 hours; individual profiles are cached for a day.
export const revalidate = 21600;
export const maxDuration = 60;

export const metadata = { title: "People — Whyd Radio" };

export default async function PeoplePage() {
  const people = await getTopPeople(60);

  return (
    <>
      <section className="hero compact">
        <p className="eyebrow">People</p>
        <h1>Who to listen to.</h1>
        <p className="lede">
          The most-followed Openwhyd curators, out of everyone posting in the hot list and everyone
          the site&apos;s founder follows. Openwhyd doesn&apos;t publish a full member directory, so
          this is a well-connected slice, not the whole site.
        </p>
      </section>

      <div className="section-head">
        <h2>Most followed</h2>
        <span className="muted small">{people.length} people</span>
      </div>
      {people.length ? (
        <PeopleRanked people={people} />
      ) : (
        <p className="error">Openwhyd didn&apos;t answer. Refresh in a moment.</p>
      )}
    </>
  );
}
