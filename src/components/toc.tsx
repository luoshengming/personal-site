import type { TocHeading } from "@/lib/toc";

type Props = { headings: TocHeading[]; showTitle?: boolean };

export function Toc({ headings, showTitle = false }: Props) {
  return (
    <nav
      aria-label="目录"
      data-reading-toc
      data-pagefind-ignore
      className={
        showTitle
          ? "max-h-[50dvh] overflow-y-auto overscroll-contain lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)]"
          : "max-h-[50dvh] overflow-y-auto overscroll-contain"
      }
    >
      {showTitle ? (
        <p className="border-b border-foreground/50 pb-3 font-serif text-lg">
          本文目录
        </p>
      ) : null}
      <ol className="mt-3 space-y-2.5 pointer-coarse:space-y-0">
        {headings.map((heading) => (
          <li
            key={heading.slug}
            className={heading.depth === 3 ? "pl-4" : undefined}
          >
            <a
              href={`#${heading.slug}`}
              className="toc-link flex items-center text-sm leading-6 text-muted-foreground hover:text-primary pointer-coarse:min-h-11"
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
