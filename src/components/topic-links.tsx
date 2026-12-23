import { ChevronRight } from 'lucide-react';
import { topicDirectory, topicUrl, withBase } from '@/lib/url';

type Props = { label: string; topics: string[] };

export function TopicLinks({ label, topics }: Readonly<Props>) {
  const names = [...new Set(topics)].slice(0, 4);
  if (names.length === 0) return null;
  return (
    <nav aria-label={label} className="topic-links">
      <span>{label}</span>
      <ul>
        {names.map((name) => (
          <li key={name}>
            <a href={topicUrl(name)}>{name}</a>
          </li>
        ))}
      </ul>
      <a className="all-topics" href={withBase(topicDirectory)}>
        全部主题 <ChevronRight className="size-3.5" aria-hidden="true" />
      </a>
    </nav>
  );
}
