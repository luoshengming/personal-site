import { topicUrl } from '@/lib/url';
import { cn } from '@/lib/utils';

type Props = {
  tag: string;
  count?: number;
  className?: string;
};

export function Tag({ tag, count, className }: Readonly<Props>) {
  return (
    <a
      href={topicUrl(tag)}
      className={cn(
        'inline-flex min-h-8 items-center justify-center rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground pointer-coarse:min-h-11 pointer-coarse:min-w-11',
        className,
      )}
    >
      #{tag}
      {count !== undefined ? <span className="ml-1">{count}</span> : null}
    </a>
  );
}
