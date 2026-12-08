import { ArrowUpRight, Rss } from "lucide-react";
import { GitHubIcon } from "@/components/icons/github-icon";
import { site } from "@/data/site";
import { withBase } from "@/lib/url";

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer
      className="mx-auto mt-16 w-full max-w-6xl px-5 sm:px-8"
      data-pagefind-ignore
    >
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-foreground/50 py-6 text-xs text-muted-foreground">
        <p className="font-mono">
          © {year} {site.name}
        </p>
        <nav aria-label="页脚" className="flex flex-wrap items-center gap-5">
          <a
            href={withBase("/subscribe/")}
            className="inline-flex items-center gap-1.5 hover:text-primary pointer-coarse:min-h-11 pointer-coarse:min-w-11"
          >
            <Rss aria-hidden="true" className="size-3.5" /> 订阅
          </a>
          <a
            href={site.author.github}
            className="inline-flex items-center gap-1.5 hover:text-primary pointer-coarse:min-h-11 pointer-coarse:min-w-11"
          >
            <GitHubIcon className="size-3.5" /> GitHub
          </a>
          <a
            href={site.author.site}
            className="inline-flex items-center gap-1 hover:text-primary pointer-coarse:min-h-11 pointer-coarse:min-w-11"
          >
            luoshengming.cn{" "}
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
          <a
            href={site.author.lab}
            className="inline-flex items-center gap-1 hover:text-primary pointer-coarse:min-h-11 pointer-coarse:min-w-11"
          >
            luoshengming.com.cn（Lab）
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </footer>
  );
}
