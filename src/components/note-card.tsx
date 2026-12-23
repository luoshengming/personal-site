import { NoteCoverImage } from '@/components/note-cover-image';
import type { Note } from '@/lib/content';
import { formatDate } from '@/lib/date';
import { getNoteCover } from '@/lib/note-cover';
import { getReadingTime } from '@/lib/reading-time';
import { withBase } from '@/lib/url';

type Props = {
  note: Note;
  headingLevel?: 'h3' | 'h4';
};

export function NoteCard({ note, headingLevel: Heading = 'h3' }: Readonly<Props>) {
  const readingTime = getReadingTime(note.body);
  return (
    <a href={withBase(`/notes/${note.id}/`)} className="note-card group">
      <div className="note-card-art">
        <NoteCoverImage cover={getNoteCover(note)} thumbnail />
      </div>
      <div>
        <time
          dateTime={note.data.date.toISOString()}
          className="font-mono text-xs text-muted-foreground"
        >
          {formatDate(note.data.date)}
        </time>

        <Heading className="mt-1 font-serif text-xl text-balance wrap-anywhere tracking-tight transition-colors group-hover:text-primary sm:text-2xl">
          {note.data.title}
        </Heading>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{note.data.description}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground">
          <span>{readingTime} 分钟</span>
          {note.data.tags.map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </div>
      </div>
    </a>
  );
}
