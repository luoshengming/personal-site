import { getNoteSeries, getPublishedNotes } from "@/lib/content";
import { feedResponse, noteFeed } from "@/lib/feed";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getNoteSeries(getPublishedNotes()).map((group) => ({
    series: group.id,
  }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ series: string }> },
) {
  const { series } = await params;
  const group = getNoteSeries(getPublishedNotes()).find(
    (entry) => entry.id === series,
  );
  if (!group) return new Response("Not found", { status: 404 });
  return feedResponse(
    noteFeed(
      group.notes.toReversed(),
      group.data.title,
      group.data.description,
      `/notes/series/${group.id}/`,
    ),
  );
}
