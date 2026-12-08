import { site } from "@/data/site";
import { getPublishedNotes } from "@/lib/content";
import { feedResponse, noteFeed } from "@/lib/feed";

export const dynamic = "force-static";

export async function GET() {
  return feedResponse(
    noteFeed(getPublishedNotes(), site.title, site.description, "/"),
  );
}
