import { ArrowUpRight, GitBranch } from 'lucide-react';
import { notFound } from 'next/navigation';
import type { ComponentType } from 'react';
import { NoteCard } from '@/components/note-card';
import { ReadingLayout } from '@/components/reading-layout';
import { Badge, Button } from '@/components/ui/badge';
import { getPublishedNotes, getPublishedProjects, isDevelopment, projects } from '@/lib/content';
import { formatDate } from '@/lib/date';
import { JsonLd, jsonLd, pageMetadata } from '@/lib/seo';
import { getHeadings } from '@/lib/toc';
import { withBase } from '@/lib/url';

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedProjects().map((project) => ({
    slug: project.id.split('/'),
  }));
}

function findProject(slug: string[]): (typeof projects)[number] | undefined {
  return projects.find((project) => project.id === slug.join('/'));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) return {};
  return pageMetadata({
    title: project.data.title,
    description: project.data.description,
    path: `/projects/${project.id}/`,
    type: 'article',
    published: project.data.date,
    tags: project.data.tags,
  });
}

export default async function ProjectPage({
  params,
}: Readonly<{ params: Promise<{ slug: string[] }> }>) {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project || (project.data.draft && !isDevelopment)) notFound();

  const { default: Content } = (await import(`@/content/projects/${project.file}`)) as {
    default: ComponentType;
  };
  const journal = getPublishedNotes()
    .filter((note) => note.data.project === project.id)
    .toReversed();
  const headings = getHeadings(project.body);
  const { title, description, date, tags, status, href, repo } = project.data;

  return (
    <ReadingLayout
      section="projects"
      title={title}
      description={description}
      date={date}
      tags={tags}
      headings={headings}
      meta={
        <>
          <Badge variant="outline">{status}</Badge>
          <time dateTime={date.toISOString()}>{formatDate(date)}</time>
        </>
      }
      navigation={
        journal.length > 0 ? (
          <section className="project-journal" aria-labelledby="journal-title" data-pagefind-ignore>
            <h2 id="journal-title">项目手记</h2>
            {journal.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </section>
        ) : null
      }
      links={
        href || repo ? (
          <div className="mt-5 flex flex-wrap gap-3">
            {href ? (
              <Button href={withBase(href)} external>
                访问项目 <ArrowUpRight aria-hidden="true" className="size-4" />
              </Button>
            ) : null}
            {repo ? (
              <Button href={repo} external variant="outline">
                <GitBranch aria-hidden="true" className="size-4" /> 源码
              </Button>
            ) : null}
          </div>
        ) : undefined
      }
    >
      <Content />
      <JsonLd
        data={jsonLd({
          schemaType: 'Article',
          title,
          description,
          path: `/projects/${project.id}/`,
          published: date,
          tags,
        })}
      />
    </ReadingLayout>
  );
}
