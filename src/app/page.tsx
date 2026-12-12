import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clock3,
  Layers,
  Sprout,
  Telescope,
} from 'lucide-react';
import { GardenIntro } from '@/components/garden-intro';
import { NoteCoverImage } from '@/components/note-cover-image';
import { ProjectCard } from '@/components/project-card';
import { SectionHeading } from '@/components/section-heading';
import { SpecimenPlate } from '@/components/specimen-plate';
import { site } from '@/data/site';
import { getNoteSeries, getPublishedNotes, getPublishedProjects } from '@/lib/content';
import { formatDate } from '@/lib/date';
import { getNoteCover } from '@/lib/note-cover';
import { getReadingTime } from '@/lib/reading-time';
import { JsonLd, jsonLd, pageMetadata } from '@/lib/seo';
import { withBase } from '@/lib/url';

export const metadata = pageMetadata({ path: '/' });

export default function Home() {
  const notes = getPublishedNotes();
  const projects = getPublishedProjects();
  const cover = notes.find((note) => note.data.featured) ?? notes[0];
  const series = getNoteSeries(notes)[0];
  const recent = notes
    .filter((note) => note.id !== cover?.id)
    .sort(
      (a, b) =>
        (b.data.updated ?? b.data.date).getTime() - (a.data.updated ?? a.data.date).getTime(),
    )
    .slice(0, 4);

  return (
    <div className="journal site-frame">
      <GardenIntro notes={notes.map(({ id, data }) => ({ id, title: data.title }))} />
      <nav className="garden-map" aria-label="花园地图">
        <a href={withBase('/notes/')}>
          <BookOpen aria-hidden="true" />
          笔记
        </a>
        <a href={withBase(series ? `/notes/series/${series.id}/` : '/search/#topics')}>
          <Layers aria-hidden="true" />
          {series?.data.title ?? '主题'}
        </a>
        <a href={withBase('/projects/')}>
          <Sprout aria-hidden="true" />
          项目
        </a>
        <a href={withBase('/observatory/')}>
          <Telescope aria-hidden="true" />
          观测台
        </a>
      </nav>
      <div className="index-columns">
        <section className="cover" aria-labelledby="cover-title">
          <div className="cover-copy">
            {cover ? (
              <p className="cover-byline">
                <span>精选笔记</span>
                <span aria-hidden="true">·</span>
                <time dateTime={cover.data.date.toISOString()}>{formatDate(cover.data.date)}</time>
              </p>
            ) : null}
            <h2 id="cover-title">{cover?.data.title ?? '数字花园'}</h2>
            <p className="cover-deck">{cover?.data.description ?? site.description}</p>
            {cover ? (
              <div className="cover-actions">
                <a
                  className="cover-link"
                  href={withBase(`/notes/${cover.id}/`)}
                  aria-label={`阅读全文：${cover.data.title}`}
                >
                  阅读全文 <ArrowRight className="size-4" aria-hidden="true" />
                </a>
                <span className="cover-time">
                  <Clock3 className="size-4" aria-hidden="true" />
                  {getReadingTime(cover.body)} 分钟阅读
                </span>
              </div>
            ) : null}
          </div>
          <div className="feature-art">
            <NoteCoverImage cover={getNoteCover(cover)} />
          </div>
        </section>
        {recent.length > 0 ? (
          <section aria-labelledby="latest-heading">
            <div className="section-line">
              <h2 id="latest-heading">最近更新</h2>
              <a className="text-action" href={withBase('/notes/')}>
                全部笔记 <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </div>
            <ul>
              {recent.map((note) => (
                <li key={note.id}>
                  <a className="note-row" href={withBase(`/notes/${note.id}/`)}>
                    <div className="row-art">
                      <NoteCoverImage cover={getNoteCover(note)} thumbnail />
                    </div>
                    <div>
                      <p className="note-meta">
                        <time dateTime={(note.data.updated ?? note.data.date).toISOString()}>
                          {formatDate(note.data.updated ?? note.data.date)}
                          {note.data.updated ? ' 修订' : null}
                        </time>
                        <span aria-hidden="true">·</span>
                        {getReadingTime(note.body)} 分钟
                      </p>
                      <h3>{note.data.title}</h3>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
      {projects.length > 0 ? (
        <section aria-labelledby="projects-heading">
          <div className="section-line">
            <h2 id="projects-heading">在做的项目</h2>
            <a className="text-action" href={withBase('/projects/')}>
              全部项目 <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>
          <div className="project-list">
            {projects.slice(0, 3).map((project) => (
              <ProjectCard project={project} key={project.id} />
            ))}
          </div>
        </section>
      ) : null}
      <section id="about" className="about">
        <div className="about-copy">
          <SectionHeading title={site.about.title} />
          <p className="about-lead">{site.about.lead}</p>
          {site.about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <ul className="about-principles">
            {site.about.principles.map((principle) => (
              <li key={principle.title}>
                <h3>{principle.title}</h3>
                <p>{principle.description}</p>
              </li>
            ))}
          </ul>
          <a className="text-action" href={site.author.github}>
            在 GitHub 上看我的代码 <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>
        <div className="about-plate">
          <SpecimenPlate />
        </div>
      </section>
      <JsonLd
        data={jsonLd({
          schemaType: 'WebSite',
          description: site.description,
          path: '/',
        })}
      />
    </div>
  );
}
