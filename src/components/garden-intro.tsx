'use client';

import { ArrowRight, BookOpen, Rss, Shuffle, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { site } from '@/data/site';
import { clearPosition, readingPosition } from '@/lib/reading-list';
import { withBase } from '@/lib/url';

type Props = { notes: { id: string; title: string }[] };

export function GardenIntro({ notes }: Readonly<Props>) {
  const shuffle = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const [position, setPosition] = useState<ReturnType<typeof readingPosition>>(null);

  useEffect(() => {
    const refresh = () => setPosition(readingPosition(notes));
    refresh();
    setReady(true);
    window.addEventListener('pageshow', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('pageshow', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [notes]);

  return (
    <>
      <div className="garden-intro">
        <div>
          <h1>写代码，也写字。</h1>
          <p>{site.author.name} 的构建与阅读手记</p>
        </div>
        <div className="garden-actions">
          {ready && notes.length > 0 ? (
            <button
              type="button"
              ref={shuffle}
              onClick={() => {
                const note = notes[Math.floor(Math.random() * notes.length)];
                if (note) window.location.assign(withBase(`/notes/${note.id}/`));
              }}
            >
              <Shuffle aria-hidden="true" className="size-4" /> 随便读一篇
            </button>
          ) : null}
          <a href={withBase('/subscribe/')}>
            <Rss aria-hidden="true" className="size-4" /> 订阅
          </a>
        </div>
      </div>
      {position ? (
        <div className="reading-return">
          <a href={withBase(`/notes/${position.id}/#${position.slug}`)}>
            <BookOpen className="size-4" aria-hidden="true" />
            <strong>继续阅读</strong>
            <span>
              {position.title} · {position.section}
            </span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            aria-label="清除阅读位置"
            title="清除阅读位置"
            onClick={() => {
              clearPosition();
              setPosition(null);
              shuffle.current?.focus({ preventScroll: true });
            }}
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </>
  );
}
