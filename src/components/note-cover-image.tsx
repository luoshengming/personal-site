// biome-ignore-all lint/performance/noImgElement: static export ships explicit width variants; next/image would drop that srcset or require a custom loader that changes it.
import { coverSource, coverVariant, coverVariantWidths } from '@/lib/covers';
import type { NoteCover } from '@/lib/note-cover';
import { withBase } from '@/lib/url';

type Props = {
  cover: NoteCover;
  thumbnail?: boolean;
  sizes?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
  className?: string;
  pagefindMeta?: boolean;
};

const thumbnailSizes = '(min-width: 640px) 128px, 88px';
const fullSizes = '(min-width: 1152px) 560px, (min-width: 768px) 48vw, calc(100vw - 40px)';

export function NoteCoverImage({
  cover,
  thumbnail = false,
  sizes,
  loading,
  fetchPriority,
  className,
  pagefindMeta = false,
}: Readonly<Props>) {
  const srcSet = coverVariantWidths(cover.name)
    .map((width) => `${withBase(coverVariant(cover.name, width))} ${width}w`)
    .join(', ');
  return (
    <img
      src={withBase(coverSource(cover.name))}
      srcSet={srcSet}
      sizes={sizes ?? (thumbnail ? thumbnailSizes : fullSizes)}
      alt={thumbnail ? '' : cover.alt}
      width={cover.width}
      height={cover.height}
      loading={loading ?? (thumbnail ? 'lazy' : 'eager')}
      fetchPriority={fetchPriority ?? (thumbnail ? 'auto' : 'high')}
      className={className ?? 'block size-full object-cover'}
      data-pagefind-meta={pagefindMeta ? 'image[src]' : undefined}
    />
  );
}
