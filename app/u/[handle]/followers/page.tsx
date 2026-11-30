import FollowsPage from "@/components/FollowsPage";

export const revalidate = 3600;

type P = { params: Promise<{ handle: string }>; searchParams: Promise<{ page?: string }> };

export default async function Page({ params, searchParams }: P) {
  const handle = decodeURIComponent((await params).handle);
  const page = Math.max(1, Math.min(500, Number((await searchParams).page) || 1));
  return <FollowsPage handle={handle} kind="followers" page={page} />;
}
