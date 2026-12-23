import type { TocHeading } from '@/lib/toc';

type Props = { headings: TocHeading[]; showTitle?: boolean };

export function Toc({ headings, showTitle = false }: Readonly<Props>) {
  return (
    <nav
      aria-label="目录"
      data-reading-toc
      data-pagefind-ignore
      className={
        showTitle
          ? 'max-h-[50dvh] overflow-y-auto overscroll-contain lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)]'
          : 'max-h-[50dvh] overflow-y-auto overscroll-contain'
      }
    >
      {showTitle ? <p className="font-serif text-lg font-semibold">本文目录</p> : null}
      <ol className="mt-2">
        {headings.map((heading) => (
          <li key={heading.slug} data-depth={heading.depth}>
            <a
              href={`#${heading.slug}`}
              className="toc-link flex min-h-9 items-center text-sm leading-6 text-muted-foreground hover:text-primary pointer-coarse:min-h-11"
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
