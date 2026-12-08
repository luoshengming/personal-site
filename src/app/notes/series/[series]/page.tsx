import { ArrowLeft, ArrowRight, Rss } from "lucide-react";
import { NoteCoverImage } from "@/components/note-cover-image";
import { SectionHeading } from "@/components/section-heading";
import { getNoteSeries, getPublishedNotes } from "@/lib/content";
import { getNoteCover } from "@/lib/note-cover";
import { getReadingTime } from "@/lib/reading-time";
import { JsonLd, jsonLd, pageMetadata } from "@/lib/seo";
import { withBase } from "@/lib/url";

export const dynamicParams = false;

export function generateStaticParams() {
  return getNoteSeries(getPublishedNotes()).map((group) => ({
    series: group.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ series: string }>;
}) {
  const { series } = await params;
  const group = getNoteSeries(getPublishedNotes()).find(
    (entry) => entry.id === series,
  );
  if (!group) return {};
  return pageMetadata({
    title: group.data.title,
    description: group.data.description,
    path: `/notes/series/${group.id}/`,
    cover: getNoteCover(group.notes[0]),
    seriesFeed: {
      title: group.data.title,
      path: `/notes/series/${group.id}/rss.xml`,
    },
  });
}

export default async function SeriesPage({
  params,
}: {
  params: Promise<{ series: string }>;
}) {
  const { series } = await params;
  const group = getNoteSeries(getPublishedNotes()).find(
    (entry) => entry.id === series,
  );
  if (!group) return null;
  const first = group.notes[0];
  const cover = getNoteCover(first);
  const feedPath = `/notes/series/${group.id}/rss.xml`;

  return (
    <section
      data-pagefind-body
      data-pagefind-filter="kind:series"
      data-pagefind-meta="kind:series"
      className="mx-auto w-full max-w-6xl px-5 pt-10 pb-16 sm:px-8 sm:pt-14"
    >
      <a
        data-pagefind-ignore
        href={withBase("/notes/")}
        className="text-action"
      >
        <ArrowLeft aria-hidden="true" className="size-4" /> 所有笔记
      </a>
      <header className="mt-6 grid items-center gap-7 border-b border-border pb-8 sm:grid-cols-2 sm:gap-12">
        <div>
          <p className="mb-4 text-sm text-muted-foreground">
            专栏 · {group.notes.length} 篇
          </p>
          <SectionHeading
            as="h1"
            title={group.data.title}
            description={group.data.description}
          />
          <div
            data-pagefind-ignore
            className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1"
          >
            <a
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"
              href={withBase(`/notes/${first.id}/`)}
            >
              从第一篇读起 <ArrowRight aria-hidden="true" className="size-4" />
            </a>
            <a className="text-action" href={withBase(feedPath)}>
              <Rss aria-hidden="true" className="size-4" />
              订阅专栏
            </a>
          </div>
        </div>
        <div className="aspect-[2.4] overflow-hidden rounded-xl sm:aspect-[1.85]">
          <NoteCoverImage cover={cover} pagefindMeta />
        </div>
      </header>
      <h2 className="mt-9 font-serif text-2xl font-semibold">专栏目录</h2>
      <ol className="mt-3 max-w-3xl">
        {group.notes.map((note, index) => (
          <li className="border-b border-border" key={note.id}>
            <a
              className="group flex items-baseline gap-5 py-5 sm:gap-8"
              href={withBase(`/notes/${note.id}/`)}
            >
              <span
                aria-hidden="true"
                className="font-mono text-sm text-muted-foreground"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="flex-1">
                <h3 className="font-serif text-xl group-hover:text-primary sm:text-2xl">
                  {note.data.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {note.data.description}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {getReadingTime(note.body)} 分钟阅读
                </p>
              </div>
              <ArrowRight
                aria-hidden="true"
                className="size-4 shrink-0 text-primary"
              />
            </a>
          </li>
        ))}
      </ol>
      <JsonLd
        data={jsonLd({
          schemaType: "CollectionPage",
          title: group.data.title,
          description: group.data.description,
          path: `/notes/series/${group.id}/`,
          cover,
        })}
      />
    </section>
  );
}
