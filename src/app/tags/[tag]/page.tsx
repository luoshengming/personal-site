import { ArrowRight, ChevronLeft } from 'lucide-react';
import { NoteCard } from '@/components/note-card';
import { NoteCoverImage } from '@/components/note-cover-image';
import { ProjectCard } from '@/components/project-card';
import { SectionHeading } from '@/components/section-heading';
import { Tag } from '@/components/ui/tag';
import {
  collectTags,
  getPublishedNotes,
  getPublishedProjects,
  type Note,
  type Project,
} from '@/lib/content';
import { formatDate } from '@/lib/date';
import { getNoteCover } from '@/lib/note-cover';
import { JsonLd, jsonLd, pageMetadata } from '@/lib/seo';
import { topicDirectory, withBase } from '@/lib/url';

export const dynamicParams = false;

function decodeTag(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

type TopicLeadProps = {
  leadNote: Note | undefined;
  lead: Note | Project;
  projects: Project[];
};

function TopicLead({ leadNote, lead, projects }: Readonly<TopicLeadProps>) {
  return (
    <article className={leadNote ? 'topic-lead with-cover' : 'topic-lead'}>
      {leadNote ? (
        <div className="lead-art">
          <NoteCoverImage cover={getNoteCover(leadNote)} />
        </div>
      ) : null}
      <div className="lead-copy">
        <p className="lead-meta">
          {leadNote ? '最新笔记' : '项目'} <span aria-hidden="true">·</span>{' '}
          {leadNote ? (
            <time dateTime={leadNote.data.date.toISOString()}>
              {formatDate(leadNote.data.date)}
            </time>
          ) : (
            projects[0].data.status
          )}
        </p>
        <h2>{lead.data.title}</h2>
        <p className="lead-desc">{lead.data.description}</p>
        <a
          className="lead-open"
          href={withBase(`/${leadNote ? 'notes' : 'projects'}/${lead.id}/`)}
          aria-label={`${leadNote ? '阅读笔记' : '查看项目'}：${lead.data.title}`}
        >
          {leadNote ? '阅读笔记' : '查看项目'}
          <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

export function generateStaticParams() {
  const allTags = collectTags(getPublishedNotes(), getPublishedProjects());
  return allTags.map(({ name }) => ({ tag: name }));
}

export async function generateMetadata({ params }: { params: Promise<{ tag: string }> }) {
  const tag = decodeTag((await params).tag);
  const notes = getPublishedNotes().filter((note) => note.data.tags.includes(tag));
  const projects = getPublishedProjects().filter((project) => project.data.tags.includes(tag));
  const count = [
    notes.length && `${notes.length} 篇笔记`,
    projects.length && `${projects.length} 个项目`,
  ]
    .filter(Boolean)
    .join(' · ');
  return pageMetadata({
    title: `${tag} · 主题`,
    description: `数字花园中与${tag}相关的${count}。`,
    path: `/tags/${encodeURIComponent(tag)}/`,
    cover: notes[0] ? getNoteCover(notes[0]) : undefined,
  });
}

export default async function TopicPage({
  params,
}: Readonly<{ params: Promise<{ tag: string }> }>) {
  const tag = decodeTag((await params).tag);
  const allNotes = getPublishedNotes();
  const allProjects = getPublishedProjects();
  const notes = allNotes.filter((note) => note.data.tags.includes(tag));
  const projects = allProjects.filter((project) => project.data.tags.includes(tag));
  const [leadNote, ...moreNotes] = notes;
  const lead = leadNote ?? projects[0];
  const listedProjects = leadNote ? projects : projects.slice(1);
  const count = [
    notes.length && `${notes.length} 篇笔记`,
    projects.length && `${projects.length} 个项目`,
  ]
    .filter(Boolean)
    .join(' · ');
  const related = collectTags(notes, projects)
    .filter(({ name }) => name !== tag)
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  if (!lead) return null;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-6 sm:px-8 sm:pt-9">
      <a href={withBase(topicDirectory)} className="text-action">
        <ChevronLeft className="size-4" aria-hidden="true" /> 全部主题
      </a>
      <header className="topic-heading">
        <SectionHeading as="h1" title={tag} />
        <p>{count}</p>
      </header>
      <TopicLead leadNote={leadNote} lead={lead} projects={projects} />
      <div className="max-w-4xl">
        {moreNotes.length > 0 ? (
          <section className="topic-section">
            <h2>更多笔记</h2>
            {moreNotes.map((note) => (
              <NoteCard note={note} key={note.id} />
            ))}
          </section>
        ) : null}
        {listedProjects.length > 0 ? (
          <section className="topic-section">
            <h2>{leadNote ? '相关项目' : '更多项目'}</h2>
            {listedProjects.map((project) => (
              <ProjectCard project={project} key={project.id} />
            ))}
          </section>
        ) : null}
        {related.length > 0 ? (
          <nav className="related-topics" aria-label="相关主题">
            <span>相关主题</span>
            {related.map(({ name }) => (
              <Tag tag={name} key={name} />
            ))}
          </nav>
        ) : null}
      </div>
      <JsonLd
        data={jsonLd({
          schemaType: 'CollectionPage',
          title: `${tag} · 主题`,
          description: `数字花园中与${tag}相关的${count}。`,
          path: `/tags/${encodeURIComponent(tag)}/`,
          cover: notes[0] ? getNoteCover(notes[0]) : undefined,
        })}
      />
    </div>
  );
}
