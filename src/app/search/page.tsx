import { SearchClient } from "@/components/search-client";
import {
  collectTags,
  getNoteSeries,
  getPublishedNotes,
  getPublishedProjects,
} from "@/lib/content";
import { formatDate } from "@/lib/date";
import { getNoteCover } from "@/lib/note-cover";
import { JsonLd, jsonLd, pageMetadata } from "@/lib/seo";
import { withBase } from "@/lib/url";

export const metadata = pageMetadata({
  path: "/search/",
  title: "搜索",
  description: "检索数字花园里的笔记、项目、专栏和正文章节。",
  noindex: true,
});

export default function SearchPage() {
  const notes = getPublishedNotes();
  const projects = getPublishedProjects();
  const groups = getNoteSeries(notes);
  const kinds = [
    { value: "note", label: "笔记", count: notes.length },
    { value: "project", label: "项目", count: projects.length },
    { value: "series", label: "专栏", count: groups.length },
  ].filter((kind) => kind.count);
  const topics = collectTags(notes, projects).sort((a, b) => b.count - a.count);
  const recentNotes = notes.slice(0, 3).map((note) => ({
    id: note.id,
    title: note.data.title,
    dateISO: note.data.date.toISOString(),
    dateLabel: formatDate(note.data.date),
    href: withBase(`/notes/${note.id}/`),
    cover: getNoteCover(note),
  }));

  return (
    <>
      <SearchClient
        notes={recentNotes}
        topics={topics}
        kinds={kinds}
        totalNotes={notes.length}
        totalProjects={projects.length}
        totalSeries={groups.length}
      />
      <JsonLd
        data={jsonLd({
          schemaType: "SearchResultsPage",
          title: "搜索",
          description: "检索数字花园里的笔记、项目、专栏和正文章节。",
          path: "/search/",
        })}
      />
    </>
  );
}
