import Link from "next/link";

export default function NotFound() {
  return (
    <section className="hero compact">
      <p className="eyebrow">404</p>
      <h1>Dead air.</h1>
      <p className="lede">
        Nothing here. <Link href="/">Back to the hot list</Link>.
      </p>
    </section>
  );
}
