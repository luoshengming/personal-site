import { site } from "@/data/site";
import type { Note } from "@/lib/content";
import { absoluteUrl } from "@/lib/url";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function noteFeed(
  notes: Note[],
  title: string,
  description: string,
  path: string,
): string {
  const siteUrl = absoluteUrl(path);
  const items = notes
    .map(
      (note) => `    <item>
      <title>${escapeXml(note.data.title)}</title>
      <link>${escapeXml(absoluteUrl(`/notes/${note.id}/`))}</link>
      <guid isPermaLink="true">${escapeXml(absoluteUrl(`/notes/${note.id}/`))}</guid>
      <pubDate>${note.data.date.toUTCString()}</pubDate>
      <description>${escapeXml(note.data.description)}</description>
${note.data.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`).join("\n")}
    </item>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>${escapeXml(description)}</description>
    <language>${site.locale}</language>
${items}
  </channel>
</rss>
`;
}

export function feedResponse(body: string): Response {
  return new Response(body, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
