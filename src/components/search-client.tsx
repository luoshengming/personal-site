// biome-ignore-all lint/performance/noImgElement: Pagefind returns ready-made lazy thumbnails; next/image cannot serve them.
"use client";

import { ArrowRight, Search, X } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { NoteCoverImage } from "@/components/note-cover-image";
import { SectionHeading } from "@/components/section-heading";
import { coverAssets } from "@/lib/covers";
import type { NoteCover } from "@/lib/note-cover";
import { basePath, withBase } from "@/lib/url";

type ResultData = {
  url: string;
  excerpt: string;
  meta: Record<string, string | undefined>;
  sub_results: { title: string; url: string }[];
};
type Hit = { score: number; data(): Promise<ResultData> };
type SearchIndex = {
  options(options: {
    baseUrl: string;
    excerptLength: number;
    ranking: { metaWeights: Record<string, number> };
  }): Promise<void>;
  search(
    query: string,
    options: { filters?: { kind: string } },
  ): Promise<{ results: Hit[] }>;
};

export type SearchKind = { value: string; label: string; count: number };
export type SearchTopic = { name: string; count: number };
export type SearchNote = {
  id: string;
  title: string;
  dateISO: string;
  dateLabel: string;
  href: string;
  cover: NoteCover;
};

type Props = {
  notes: SearchNote[];
  topics: SearchTopic[];
  kinds: SearchKind[];
  totalNotes: number;
  totalProjects: number;
  totalSeries: number;
};

const historyKey = `garden:${basePath}/search-history`;
const batchSize = 8;
const searchArtCover: NoteCover = {
  name: "reading-window",
  ...coverAssets["reading-window"],
  alt: "",
};

function loadIndex(): Promise<SearchIndex> {
  const importer = new Function("path", "return import(path)") as (
    path: string,
  ) => Promise<SearchIndex>;
  return importer(withBase("/pagefind/pagefind.js")).then(async (api) => {
    await api.options({
      baseUrl: withBase("/"),
      excerptLength: 28,
      ranking: {
        metaWeights: {
          title: 5,
          description: 1,
          image: 0,
          image_alt: 0,
          kind: 0,
          date: 0,
        },
      },
    });
    return api;
  });
}

function markedText(excerpt: string): ReactNode[] {
  // Pagefind escapes the text and only emits <mark> for highlights. Parse it
  // inertly, keep text and marks, and never copy other elements or attributes.
  const template = document.createElement("template");
  template.innerHTML = excerpt;
  let key = 0;
  const copy = (source: Node): ReactNode[] => {
    const nodes: ReactNode[] = [];
    for (const child of source.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) {
        nodes.push(child.textContent ?? "");
      } else if (child instanceof HTMLElement && child.tagName === "MARK") {
        nodes.push(<mark key={`mark-${key++}`}>{copy(child)}</mark>);
      } else {
        nodes.push(...copy(child));
      }
    }
    return nodes;
  };
  return copy(template.content);
}

export function SearchClient({
  notes,
  topics,
  kinds,
  totalNotes,
  totalProjects,
  totalSeries,
}: Props) {
  const [enhanced, setEnhanced] = useState(false);
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState("all");
  const [hits, setHits] = useState<ResultData[]>([]);
  const [displayed, setDisplayed] = useState(batchSize);
  const [status, setStatus] = useState("");
  const [error, setError] = useState(false);
  const [searching, setSearching] = useState(false);
  const [recentTerms, setRecentTerms] = useState<string[]>([]);
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const index = useRef<Promise<SearchIndex> | null>(null);
  const generation = useRef(0);
  const debounce = useRef<number | undefined>(undefined);
  const composing = useRef(false);
  const focusOnReady = useRef(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the URL is read once when the page loads.
  useEffect(() => {
    setEnhanced(true);
    try {
      const stored: unknown = JSON.parse(
        sessionStorage.getItem(historyKey) ?? "[]",
      );
      if (Array.isArray(stored)) {
        setRecentTerms(
          stored
            .filter(
              (term): term is string =>
                typeof term === "string" &&
                term.length > 0 &&
                term.length <= 200,
            )
            .slice(0, 5),
        );
      }
    } catch {
      /* Search also works when tab storage is unavailable. */
    }

    const params = new URLSearchParams(window.location.search);
    const initialQuery = (params.get("q") ?? "").slice(0, 200);
    const initialScope =
      kinds.find((kind) => kind.value === params.get("scope"))?.value ?? "all";
    setQuery(initialQuery);
    setScope(initialScope);
    if (initialQuery) void schedule(initialQuery, initialScope, 0);
    focusOnReady.current = window.location.hash === "#garden-query";

    const onPopState = () => {
      const next = new URLSearchParams(window.location.search);
      const nextQuery = (next.get("q") ?? "").slice(0, 200);
      const nextScope =
        kinds.find((kind) => kind.value === next.get("scope"))?.value ?? "all";
      setQuery(nextQuery);
      setScope(nextScope);
      void schedule(nextQuery, nextScope, 0);
    };
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.clearTimeout(debounce.current);
    };
    // The initial query is read once when the page loads.
  }, []);

  useEffect(() => {
    if (enhanced && focusOnReady.current) {
      focusOnReady.current = false;
      input.current?.focus();
    }
  }, [enhanced]);

  useEffect(() => {
    if (focusIndex === null) return;
    const link = results.current?.children[focusIndex]?.querySelector("a");
    link?.focus();
    setFocusIndex(null);
  }, [focusIndex]);

  function saveHistory(entries: string[]) {
    setRecentTerms(entries);
    try {
      sessionStorage.setItem(historyKey, JSON.stringify(entries));
    } catch {
      /* Keep history on this page. */
    }
  }

  function rememberQuery(term: string) {
    const value = term.trim();
    if (!value) return;
    saveHistory(
      [value, ...recentTerms.filter((entry) => entry !== value)].slice(0, 5),
    );
  }

  function updateUrl(term: string, scopeValue: string) {
    const url = new URL(window.location.href);
    if (term) url.searchParams.set("q", term);
    else url.searchParams.delete("q");
    if (term && scopeValue !== "all") url.searchParams.set("scope", scopeValue);
    else url.searchParams.delete("scope");
    if (url.href !== window.location.href) {
      window.history.replaceState(window.history.state, "", url);
    }
  }

  async function run(id: number, term: string, scopeValue: string) {
    try {
      index.current ??= loadIndex();
      const api = await index.current;
      if (id !== generation.current) return;
      const result = await api.search(
        term,
        scopeValue === "all" ? {} : { filters: { kind: scopeValue } },
      );
      if (id !== generation.current) return;
      const found = (
        await Promise.all(
          result.results
            .filter((hit) => hit.score > 0)
            .map((hit) => hit.data()),
        )
      ).filter(Boolean);
      if (id !== generation.current) return;
      setHits(found);
      setDisplayed(batchSize);
      setSearching(false);
      setStatus(
        found.length
          ? `找到 ${found.length} 条结果`
          : "没有找到匹配内容。试试更短的关键词，或换一个搜索范围。",
      );
    } catch {
      if (id !== generation.current) return;
      index.current = null;
      setSearching(false);
      setError(true);
      setHits([]);
      setStatus("搜索索引暂时无法读取。可以重试，或从下方目录继续浏览。");
    }
  }

  function schedule(term: string, scopeValue: string, delay = 0) {
    const id = ++generation.current;
    window.clearTimeout(debounce.current);
    updateUrl(term, scopeValue);
    setError(false);
    setHits([]);
    setDisplayed(batchSize);
    setSearching(Boolean(term));
    if (!term) {
      setStatus("");
      return;
    }
    setStatus("正在查找…");
    debounce.current = window.setTimeout(() => {
      void run(id, term, scopeValue);
    }, delay);
  }

  function selectScope(next: string) {
    setScope(next);
    void schedule(query, next, 0);
  }

  function clearQuery() {
    setQuery("");
    input.current?.focus();
    void schedule("", scope, 0);
  }

  const showResults = Boolean(query);
  const visibleHits = hits.slice(0, displayed);
  const kindLabel = (kind: string | undefined) =>
    kinds.find((entry) => entry.value === kind)?.label ?? "笔记";

  return (
    <div className="garden-search mx-auto w-full max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
      <div className="search-mast">
        <div className="search-intro">
          <SectionHeading as="h1" title="搜索" />
          <p>
            {[
              totalNotes && `${totalNotes} 篇笔记`,
              totalProjects && `${totalProjects} 个项目`,
              totalSeries && `${totalSeries} 个专栏`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <div className="search-art" aria-hidden="true">
          <NoteCoverImage
            cover={searchArtCover}
            sizes="(min-width: 1152px) 420px, (min-width: 640px) 38vw, 110px"
            loading="eager"
          />
        </div>
        <search className="query-area" aria-label="站内搜索">
          <form
            id="garden-search-form"
            className="query-field"
            action={withBase("/search/")}
            hidden={!enhanced}
            onSubmit={(event) => {
              event.preventDefault();
              rememberQuery(query);
              void schedule(query, scope, 0);
            }}
          >
            <Search aria-hidden="true" className="size-5 shrink-0" />
            <input
              id="garden-query"
              type="search"
              name="q"
              placeholder="搜索标题、正文或标签"
              aria-label="搜索标题、正文或标签"
              autoComplete="off"
              enterKeyHint="search"
              maxLength={200}
              value={query}
              ref={input}
              onChange={(event) => {
                const value = event.target.value;
                setQuery(value);
                if (!composing.current) void schedule(value, scope, 140);
              }}
              onCompositionStart={() => {
                composing.current = true;
                generation.current++;
                window.clearTimeout(debounce.current);
              }}
              onCompositionEnd={(event) => {
                composing.current = false;
                const value = event.currentTarget.value;
                setQuery(value);
                void schedule(value, scope, 140);
              }}
              onKeyDown={(event) => {
                if (
                  event.key === "Escape" &&
                  !event.nativeEvent.isComposing &&
                  query
                ) {
                  event.preventDefault();
                  clearQuery();
                }
              }}
            />
            <button
              type="button"
              id="clear-query"
              aria-label="清除搜索"
              title="清除搜索"
              hidden={!query}
              onClick={clearQuery}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </form>
        </search>
      </div>
      <noscript>
        <p className="mt-4 text-sm text-muted-foreground">
          启用 JavaScript 可搜索正文，也可以从下面的笔记和主题开始阅读。
        </p>
      </noscript>
      <section id="search-matches" aria-label="搜索结果" hidden={!showResults}>
        <fieldset className="search-scopes" aria-label="搜索范围">
          <legend className="sr-only">搜索范围</legend>
          {["all", ...kinds.map((kind) => kind.value)].map((value) => {
            const label =
              value === "all"
                ? "全部"
                : kinds.find((kind) => kind.value === value)?.label;
            return (
              <label key={value}>
                <input
                  type="radio"
                  name="kind"
                  value={value}
                  checked={scope === value}
                  onChange={() => selectScope(value)}
                />
                <span>{label}</span>
              </label>
            );
          })}
        </fieldset>
        <p
          id="search-status"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {status}
        </p>
        <ul
          id="search-results"
          className="result-list"
          aria-label="匹配内容"
          ref={results}
        >
          {visibleHits.map((data) => {
            const section = data.sub_results.find(
              (result) =>
                result.url.includes("#") && result.title !== data.meta.title,
            );
            return (
              <li className="search-hit" key={data.url}>
                <div className="hit-copy">
                  <span className="hit-meta">
                    {[kindLabel(data.meta.kind), data.meta.date]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  <h2>
                    <a
                      className="hit-title"
                      href={data.url}
                      onClick={() => rememberQuery(query)}
                    >
                      {data.meta.title ?? data.url}
                    </a>
                  </h2>
                  <p className="hit-excerpt">
                    {markedText(data.excerpt || data.meta.description || "")}
                  </p>
                  {section ? (
                    <a
                      className="hit-section text-action"
                      href={section.url}
                      onClick={() => rememberQuery(query)}
                    >
                      <span>跳到「{section.title}」</span>{" "}
                      <ArrowRight aria-hidden="true" className="size-3.5" />
                    </a>
                  ) : null}
                </div>
                {data.meta.image ? (
                  <img
                    className="hit-image"
                    src={data.meta.image}
                    alt=""
                    width={120}
                    height={80}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.hidden = true;
                    }}
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          className="text-action"
          hidden={displayed >= hits.length}
          disabled={searching}
          onClick={() => {
            setFocusIndex(displayed);
            setDisplayed((count) => count + batchSize);
          }}
        >
          显示更多结果 <ArrowRight className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="text-action"
          hidden={!error}
          onClick={() => window.location.reload()}
        >
          重新搜索 <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </section>
      <section
        id="recent-searches"
        hidden={!enhanced || Boolean(query) || recentTerms.length === 0}
        className="mt-5"
        aria-labelledby="recent-searches-title"
      >
        <div className="flex flex-wrap items-center gap-x-4">
          <h2 id="recent-searches-title" className="text-sm font-medium">
            最近搜索
          </h2>
          <button
            type="button"
            className="min-h-11 cursor-pointer text-xs text-muted-foreground underline underline-offset-4"
            aria-label="清除最近搜索"
            onClick={() => {
              saveHistory([]);
              input.current?.focus();
            }}
          >
            清除
          </button>
        </div>
        <div id="recent-terms" className="flex flex-wrap gap-2">
          {recentTerms.map((term) => (
            <button
              type="button"
              className="recent-term"
              key={term}
              onClick={() => {
                setQuery(term);
                input.current?.focus();
                void schedule(term, scope, 0);
              }}
            >
              {term}
            </button>
          ))}
        </div>
      </section>
      <div
        id="search-browse"
        className="search-browse"
        hidden={showResults && !error && (searching || hits.length > 0)}
      >
        <section>
          <div className="browse-heading">
            <h2>最近的笔记</h2>
            <a className="text-action" href={withBase("/notes/")}>
              全部笔记 <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>
          <ul>
            {notes.map((note) => (
              <li key={note.id}>
                <a className="browse-note" href={note.href}>
                  <div className="browse-thumb">
                    <NoteCoverImage cover={note.cover} thumbnail />
                  </div>
                  <div>
                    <time dateTime={note.dateISO}>{note.dateLabel}</time>
                    <h3>{note.title}</h3>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="topics">
          <div className="browse-heading">
            <h2 id="topics" tabIndex={-1}>
              浏览主题
            </h2>
            <span className="topic-total">{topics.length} 个主题</span>
          </div>
          <ul className="topic-list">
            {topics.map((topic) => (
              <li key={topic.name}>
                <a href={withBase(`/tags/${encodeURIComponent(topic.name)}/`)}>
                  <span>{topic.name}</span>
                  <span className="topic-count">
                    {topic.count}
                    <span className="sr-only"> 项内容</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <a className="text-action mt-3" href={withBase("/projects/")}>
            浏览项目 <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </section>
      </div>
    </div>
  );
}
