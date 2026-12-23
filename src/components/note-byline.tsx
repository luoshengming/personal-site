import { Clock } from 'lucide-react';
import { site } from '@/data/site';
import { formatDate } from '@/lib/date';
import { withBase } from '@/lib/url';

type Props = { date: Date; updated?: Date; minutes: number };

export function NoteByline({ date, updated, minutes }: Readonly<Props>) {
  return (
    <>
      <a href={withBase('/#about')} rel="author" className="text-action">
        {site.author.name}
      </a>
      <span>
        发布于{' '}
        <time className="font-mono" dateTime={date.toISOString()}>
          {formatDate(date)}
        </time>
      </span>
      {updated ? (
        <span>
          修订于{' '}
          <time className="font-mono" dateTime={updated.toISOString()}>
            {formatDate(updated)}
          </time>
        </span>
      ) : null}
      <span className="inline-flex items-center gap-1">
        <Clock className="size-3.5" aria-hidden="true" /> {minutes} 分钟阅读
      </span>
    </>
  );
}
