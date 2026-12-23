import { ArrowLeft, ArrowUpRight, ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { NoteCoverImage } from '@/components/note-cover-image';
import { Toc } from '@/components/toc';
import { TocTracker } from '@/components/toc-tracker';
import { Tag } from '@/components/ui/tag';
import { site } from '@/data/site';
import { formatDate } from '@/lib/date';
import type { NoteCover } from '@/lib/note-cover';
import type { TocHeading } from '@/lib/toc';
import { withBase } from '@/lib/url';
import { cn } from '@/lib/utils';

type Props = {
  section: 'notes' | 'projects';
  noteId?: string;
  title: string;
  description: string;
  date: Date;
  tags: string[];
  headings: TocHeading[];
  cover?: NoteCover;
  series?: ReactNode;
  meta?: ReactNode;
  tools?: ReactNode;
  links?: ReactNode;
  navigation?: ReactNode;
  children: ReactNode;
};

export function ReadingLayout({
  section,
  noteId,
  title,
  description,
  date,
  tags,
  headings,
  cover,
  series,
  meta,
  tools,
  links,
  navigation,
  children,
}: Readonly<Props>) {
  const isNote = section === 'notes';
  const kind = isNote ? 'note' : 'project';
  const tocHeadings = headings.filter((heading) => heading.depth === 2 || heading.depth === 3);
  const hasToc = tocHeadings.length > 1;

  return (
    <>
      <article
        className={cn('site-frame pb-4 pt-3 sm:pt-7', hasToc && 'with-rail')}
        data-pagefind-body
        data-pagefind-filter={`kind:${kind}`}
        data-pagefind-meta={`kind:${kind}`}
      >
        <div className={!cover ? 'reading-frame' : undefined}>
          <div className="flex flex-wrap items-center justify-between gap-x-3" data-pagefind-ignore>
            <a className="text-action" href={withBase(`/${section}/`)}>
              <ArrowLeft className="size-4" aria-hidden="true" /> {isNote ? '所有笔记' : '所有项目'}
            </a>
            {noteId && (
              <a
                className="text-action"
                href={`${site.author.site}/notes/${noteId}/`}
                rel="external"
              >
                在另一站阅读本文 <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            )}
          </div>
          <header
            data-pagefind-meta={`date:${formatDate(date)}`}
            className={cn('reader-head', cover && 'with-art')}
          >
            <div>
              {series}
              <h1 data-pagefind-meta="title">{title}</h1>
              <p className="reader-deck" data-pagefind-meta="description">
                {description}
              </p>
              <div
                className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 sm:mt-6 text-sm text-muted-foreground"
                data-pagefind-ignore
              >
                {meta}
              </div>
              {tags.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Tag tag={tag} key={tag} />
                  ))}
                </div>
              ) : null}
              {links ? <div data-pagefind-ignore>{links}</div> : null}
            </div>
            {cover ? (
              <div className="reader-art">
                <NoteCoverImage cover={cover} pagefindMeta />
              </div>
            ) : null}
          </header>
        </div>
        <div className="reading-frame">
          {tools}
          {hasToc ? (
            <details
              className="mobile-toc mt-3 border-y border-border lg:hidden"
              data-pagefind-ignore
            >
              <summary className="flex min-h-11 cursor-pointer items-center justify-between text-sm text-primary">
                本文目录 <span className="current-heading" data-current-heading />
                <ChevronDown aria-hidden="true" className="toc-chevron size-4 shrink-0" />
              </summary>
              <Toc headings={tocHeadings} />
            </details>
          ) : null}
          <div className="reader-columns">
            <div className="prose min-w-0 max-w-none" data-reading-content>
              {children}
            </div>
            {hasToc ? (
              <aside className="hidden lg:block" data-pagefind-ignore>
                <Toc headings={tocHeadings} showTitle />
              </aside>
            ) : null}
          </div>
          {navigation}
        </div>
      </article>
      <TocTracker />
    </>
  );
}
