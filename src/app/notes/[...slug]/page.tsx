import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { notFound } from 'next/navigation';
import type { ComponentType } from 'react';
import { NoteByline } from '@/components/note-byline';
import { ReaderTools } from '@/components/reader-tools';
import { ReadingLayout } from '@/components/reading-layout';
import {
  projects as allProjects,
  getNoteSeries,
  getPublishedNotes,
  getPublishedProjects,
  isDevelopment,
  type Note,
  type NoteSeries,
  notes,
} from '@/lib/content';
import { getNoteCover } from '@/lib/note-cover';
import { assertNoteProjects, projectReferenceIds } from '@/lib/project-reference';
import { getReadingTime } from '@/lib/reading-time';
import { JsonLd, jsonLd, pageMetadata } from '@/lib/seo';
import { getHeadings } from '@/lib/toc';
import { withBase } from '@/lib/url';

export const dynamicParams = false;

export function generateStaticParams() {
  const published = getPublishedNotes();
  // Draft projects are rendered in development only; a published note that
  // references one must fail the production build instead of losing its link.
  assertNoteProjects(published, projectReferenceIds(allProjects, isDevelopment));
  return published.map((note) => ({ slug: note.id.split('/') }));
}

function findNote(slug: string[]): (typeof notes)[number] | undefined {
  return notes.find((note) => note.id === slug.join('/'));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const note = findNote(slug);
  if (!note) return {};
  return pageMetadata({
    title: note.data.title,
    description: note.data.description,
    path: `/notes/${note.id}/`,
    type: 'article',
    cover: getNoteCover(note),
    published: note.data.date,
    modified: note.data.updated,
    tags: note.data.tags,
  });
}

function adjacentNotes(note: Note, published: Note[], group: NoteSeries | undefined) {
  const chapter = group?.notes.findIndex((entry) => entry.id === note.id) ?? -1;
  const archiveIndex = published.findIndex((entry) => entry.id === note.id);
  return {
    newer: group ? group.notes[chapter + 1] : published[archiveIndex - 1],
    older: group ? group.notes[chapter - 1] : published[archiveIndex + 1],
  };
}

export default async function NotePage({
  params,
}: Readonly<{ params: Promise<{ slug: string[] }> }>) {
  const { slug } = await params;
  const note = findNote(slug);
  if (!note || (note.data.draft && !isDevelopment)) notFound();

  const published = getPublishedNotes();
  const groups = getNoteSeries(published);
  const group = groups.find((entry) => entry.id === note.data.series);
  const chapter = group?.notes.findIndex((entry) => entry.id === note.id) ?? -1;
  const { newer, older } = adjacentNotes(note, published, group);
  const project = getPublishedProjects().find((entry) => entry.id === note.data.project);
  const headings = getHeadings(note.body);
  const minutes = getReadingTime(note.body);
  const { default: Content } = (await import(`@/content/notes/${note.file}`)) as {
    default: ComponentType;
  };

  return (
    <ReadingLayout
      section="notes"
      noteId={note.id}
      title={note.data.title}
      description={note.data.description}
      date={note.data.date}
      tags={note.data.tags}
      headings={headings}
      cover={getNoteCover(note)}
      series={
        group ? (
          <a
            data-pagefind-ignore
            className="text-action"
            href={withBase(`/notes/series/${group.id}/`)}
          >
            <BookOpen className="size-4" aria-hidden="true" /> {group.data.title} · 第 {chapter + 1}{' '}
            篇 / 共 {group.notes.length} 篇
          </a>
        ) : undefined
      }
      meta={<NoteByline date={note.data.date} updated={note.data.updated} minutes={minutes} />}
      tools={<ReaderTools id={note.id} title={note.data.title} />}
      navigation={
        <>
          {project ? (
            <p
              data-pagefind-ignore
              className="mt-8 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground"
            >
              相关项目{' '}
              <a
                className="text-action"
                data-related-project
                href={withBase(`/projects/${project.id}/`)}
              >
                {project.data.title} <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </p>
          ) : null}
          {newer || older ? (
            <nav
              data-pagefind-ignore
              aria-label="文章导航"
              className="mt-12 grid gap-5 border-y border-border py-5 sm:grid-cols-2"
            >
              {older ? (
                <a href={withBase(`/notes/${older.id}/`)} className="group">
                  <span className="text-xs text-muted-foreground">
                    {group ? '专栏上一篇' : '上一篇'}
                  </span>
                  <span className="mt-2 flex items-center gap-2 font-serif group-hover:text-primary">
                    <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
                    {older.data.title}
                  </span>
                </a>
              ) : null}
              {newer ? (
                <a
                  href={withBase(`/notes/${newer.id}/`)}
                  className="group sm:col-start-2 sm:text-right"
                >
                  <span className="text-xs text-muted-foreground">
                    {group ? '专栏下一篇' : '下一篇'}
                  </span>
                  <span className="mt-2 flex items-center gap-2 font-serif group-hover:text-primary sm:justify-end">
                    {newer.data.title}
                    <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                  </span>
                </a>
              ) : null}
            </nav>
          ) : null}
        </>
      }
    >
      <Content />
      <JsonLd
        data={jsonLd({
          schemaType: 'BlogPosting',
          title: note.data.title,
          description: note.data.description,
          path: `/notes/${note.id}/`,
          cover: getNoteCover(note),
          published: note.data.date,
          modified: note.data.updated,
          tags: note.data.tags,
        })}
      />
    </ReadingLayout>
  );
}
