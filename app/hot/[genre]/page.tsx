import { redirect } from "next/navigation";

// Openwhyd's /hot/<genre> endpoint no longer filters (every genre returns the
// same global list), so old genre links go to a search for that genre instead.
export default async function HotGenre({ params }: { params: Promise<{ genre: string }> }) {
  const { genre } = await params;
  redirect(`/search?q=${encodeURIComponent(genre)}`);
}
