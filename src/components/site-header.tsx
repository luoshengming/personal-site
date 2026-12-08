"use client";

import { Leaf, Menu, Search, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/data/site";
import { basePath, withBase } from "@/lib/url";

function useCurrentPath(): string {
  const pathname = usePathname() ?? "/";
  if (basePath && pathname.startsWith(basePath)) {
    return pathname.slice(basePath.length) || "/";
  }
  return pathname;
}

export function SiteHeader() {
  const path = useCurrentPath();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        event.shiftKey ||
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== "k"
      )
        return;
      const field = document.querySelector<HTMLInputElement>("#garden-query");
      if (
        event.target instanceof Element &&
        event.target !== field &&
        event.target.closest("input, textarea, select, [contenteditable=true]")
      )
        return;
      event.preventDefault();
      if (field) {
        field.focus();
        field.select();
      } else {
        window.location.assign(withBase("/search/#garden-query"));
      }
    };

    const menu =
      document.querySelector<HTMLDetailsElement>("[data-mobile-nav]");
    const onClick = (event: Event) => {
      if (event.target instanceof Element && event.target.closest("a")) {
        if (menu) menu.open = false;
      }
    };
    const onMenuKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu?.open) {
        menu.open = false;
        menu.querySelector("summary")?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    menu?.addEventListener("click", onClick);
    menu?.addEventListener("keydown", onMenuKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      menu?.removeEventListener("click", onClick);
      menu?.removeEventListener("keydown", onMenuKeyDown);
    };
  }, []);

  const links = site.nav.map((item) => {
    const url = withBase(item.href);
    const current =
      path === item.href
        ? ("page" as const)
        : path.startsWith(item.href)
          ? ("location" as const)
          : undefined;
    return { ...item, url, current };
  });

  return (
    <header className="masthead sticky top-0 z-50" data-pagefind-ignore>
      <div className="mx-auto flex min-h-14 w-full max-w-6xl items-center gap-2 px-5 sm:gap-5 sm:px-8">
        <a
          href={withBase("/")}
          className="mast-brand"
          aria-label="数字花园首页"
          aria-current={path === "/" ? "page" : undefined}
        >
          <span className="brand-emblem">
            <Leaf className="size-5" aria-hidden="true" />
          </span>
          <span>数字花园</span>
        </a>
        <nav className="hidden items-center gap-1 md:flex" aria-label="主导航">
          {links.map((item) => (
            <a
              className="nav-item"
              href={item.url}
              key={item.label}
              aria-current={item.current}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center">
          <a
            className="search-link"
            href={withBase("/search/")}
            aria-label="搜索"
            aria-current={path === "/search/" ? "page" : undefined}
            aria-keyshortcuts="Meta+K Control+K"
            title="搜索（⌘K / Ctrl+K）"
          >
            <Search className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">搜索</span>
          </a>
          <ThemeToggle />
          <details className="group relative md:hidden" data-mobile-nav>
            <summary className="grid size-11 cursor-pointer list-none place-items-center [&::-webkit-details-marker]:hidden">
              <span className="sr-only group-open:hidden">打开菜单</span>
              <span className="sr-only hidden group-open:block">关闭菜单</span>
              <Menu aria-hidden="true" className="size-5 group-open:hidden" />
              <X
                aria-hidden="true"
                className="hidden size-5 group-open:block"
              />
            </summary>
            <nav
              aria-label="移动端导航"
              className="absolute right-0 top-full grid w-44 rounded-xl border border-border bg-card p-2 shadow-lg"
            >
              {links.map((item) => (
                <a
                  className="min-h-11 rounded-lg px-4 py-3 text-sm hover:bg-muted"
                  href={item.url}
                  key={item.label}
                  aria-current={item.current}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
