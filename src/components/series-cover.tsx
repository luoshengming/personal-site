import { ArrowUpRight, BookOpen } from "lucide-react";
import { NoteCoverImage } from "@/components/note-cover-image";
import type { NoteSeries } from "@/lib/content";
import { getNoteCover } from "@/lib/note-cover";
import { withBase } from "@/lib/url";

type Props = { series: NoteSeries };

export function SeriesCover({ series }: Props) {
  return (
    <a
      className="series-cover group"
      href={withBase(`/notes/series/${series.id}/`)}
    >
      <div className="series-copy">
        <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <BookOpen className="size-4" aria-hidden="true" /> 专栏 ·{" "}
          {series.notes.length} 篇
        </span>
        <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
          {series.data.title}
        </h2>
        <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
          {series.data.description}
        </p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
          阅读专栏 <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </div>
      <div className="series-art">
        <NoteCoverImage cover={getNoteCover(series.notes[0])} />
      </div>
    </a>
  );
}
