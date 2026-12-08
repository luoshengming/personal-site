"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Star } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { fetchGitHubRepos } from "@/lib/github";

const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
  month: "short",
  day: "numeric",
});

function RepoCard({
  repo,
}: {
  repo: Awaited<ReturnType<typeof fetchGitHubRepos>>[number];
}) {
  const updatedAt = new Date(repo.updated_at);
  const updatedLabel = Number.isNaN(updatedAt.getTime())
    ? "未知时间"
    : dateFormatter.format(updatedAt);

  return (
    <a
      href={repo.html_url}
      target="_blank"
      rel="noreferrer"
      className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
    >
      <Card className="h-full gap-0 bg-card/60 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-lg group-hover:shadow-black/5 group-hover:ring-brand/40 dark:group-hover:shadow-black/30">
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground">
                {repo.language ?? "Code"}
              </span>
              <Badge
                variant="outline"
                className="h-5 gap-1 px-1.5 font-mono text-[0.58rem] text-muted-foreground"
              >
                <Star className="size-2.5" />
                {repo.stargazers_count}
              </Badge>
            </div>
            <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </div>
          <h3 className="mt-3 font-heading text-lg font-semibold tracking-tight">
            {repo.name}
          </h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {repo.description ?? "没有填写描述。"}
          </p>
        </CardHeader>
        <CardContent className="mt-auto pt-4 font-mono text-[0.6rem] text-muted-foreground">
          更新于 {updatedLabel}
        </CardContent>
      </Card>
    </a>
  );
}

function SkeletonCard() {
  return (
    <div className="h-44 animate-pulse rounded-xl border border-border/60 bg-card/40 p-5">
      <div className="h-3 w-20 rounded bg-muted" />
      <div className="mt-4 h-5 w-2/3 rounded bg-muted" />
      <div className="mt-3 h-3 w-full rounded bg-muted" />
      <div className="mt-2 h-3 w-4/5 rounded bg-muted" />
    </div>
  );
}

export function GitHubSection() {
  const { github, author } = siteConfig;
  const query = useQuery({
    queryKey: ["github-repos", author.githubUsername],
    queryFn: ({ signal }) =>
      fetchGitHubRepos(author.githubUsername, { signal }),
  });

  return (
    <section
      id="github"
      className="scroll-mt-24 border-t border-border/60 py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            index="02"
            eyebrow={github.eyebrow}
            title={github.title}
            description={github.description}
          />
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {query.isPending ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : query.isError ? (
            <Card className="gap-0 bg-card/60 md:col-span-2">
              <CardHeader>
                <h3 className="font-heading text-lg font-semibold">
                  暂时没取到 GitHub 数据
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  API 可能限流或网络不可用。可以直接去 GitHub 看最新的仓库。
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void query.refetch()}
                  >
                    重试
                  </Button>
                  <a
                    href={author.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-brand underline-offset-4 hover:underline"
                  >
                    打开 GitHub
                    <ArrowUpRight className="size-3.5" />
                  </a>
                </div>
              </CardHeader>
            </Card>
          ) : query.data.length > 0 ? (
            query.data.map((repo) => (
              <Reveal key={repo.id} className="h-full">
                <RepoCard repo={repo} />
              </Reveal>
            ))
          ) : (
            <Card className="gap-0 bg-card/60 md:col-span-2">
              <CardHeader>
                <h3 className="font-heading text-lg font-semibold">
                  还没有公开仓库
                </h3>
              </CardHeader>
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}
