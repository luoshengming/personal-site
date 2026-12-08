import { Rss } from "lucide-react";
import { NotesArchive } from "@/components/notes-archive";
import { SectionHeading } from "@/components/section-heading";
import { SeriesCover } from "@/components/series-cover";
import { TopicLinks } from "@/components/topic-links";
import { getNoteSeries, getPublishedNotes } from "@/lib/content";
import { JsonLd, jsonLd, pageMetadata } from "@/lib/seo";
import { withBase } from "@/lib/url";

export const metadata = pageMetadata({
  path: "/notes/",
  title: "笔记",
  description: "luoshengming 的建站、阅读与写作笔记，按专栏和时间归档。",
});

export default function NotesPage() {
  const notes = getPublishedNotes();
  const series = getNoteSeries(notes);
  const topics = notes.flatMap((note) => note.data.tags.slice(0, 1));

  return (
    <section className="mx-auto w-full max-w-6xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <SectionHeading as="h1" title="笔记档案" />
        <a href={withBase("/subscribe/")} className="text-action">
          <Rss className="size-4" aria-hidden="true" /> 订阅 RSS
        </a>
      </header>
      <div className="grid gap-4">
        {series.map((group) => (
          <SeriesCover series={group} key={group.id} />
        ))}
      </div>
      <div className="mt-6">
        <TopicLinks label="笔记主题" topics={topics} />
      </div>
      <div className="mt-8 max-w-4xl">
        <NotesArchive notes={notes} />
      </div>
      <JsonLd
        data={jsonLd({
          schemaType: "CollectionPage",
          title: "笔记",
          description:
            "luoshengming 的建站、阅读与写作笔记，按专栏和时间归档。",
          path: "/notes/",
        })}
      />
    </section>
  );
}
