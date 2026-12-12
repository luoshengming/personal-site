'use client';

import { BookOpen, Check, Folder, Leaf, Menu, Search, Telescope, UserRound, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { site } from '@/data/site';
import { basePath, withBase } from '@/lib/url';

function useCurrentPath(): string {
  const pathname = usePathname() ?? '/';
  if (basePath && pathname.startsWith(basePath)) {
    return pathname.slice(basePath.length) || '/';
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
        event.key.toLowerCase() !== 'k'
      )
        return;
      const field = document.querySelector<HTMLInputElement>('#garden-query');
      if (
        event.target instanceof Element &&
        event.target !== field &&
        event.target.closest('input, textarea, select, [contenteditable=true]')
      )
        return;
      event.preventDefault();
      if (field) {
        field.focus();
        field.select();
      } else {
        window.location.assign(withBase('/search/#garden-query'));
      }
    };

    const menu = document.querySelector<HTMLDetailsElement>('[data-mobile-nav]');
    const shortcut = document.querySelector('.site-search kbd');
    if (shortcut && /Mac|iPhone|iPad/.test(navigator.userAgent)) shortcut.textContent = '⌘ K';
    const dismissOutside = (event: Event) => {
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target))
        menu.open = false;
    };
    const onClick = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('a')) {
        if (menu) menu.open = false;
      }
    };
    const onMenuKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menu?.open) {
        menu.open = false;
        menu.querySelector('summary')?.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    menu?.addEventListener('click', onClick);
    menu?.addEventListener('keydown', onMenuKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
      menu?.removeEventListener('click', onClick);
      menu?.removeEventListener('keydown', onMenuKeyDown);
    };
  }, []);

  const icons = {
    '/notes/': BookOpen,
    '/projects/': Folder,
    '/observatory/': Telescope,
    '/#about': UserRound,
  };
  const links = site.nav.map((item) => {
    const url = withBase(item.href);
    const current =
      path === item.href
        ? ('page' as const)
        : path.startsWith(item.href)
          ? ('location' as const)
          : undefined;
    return { ...item, icon: icons[item.href], url, current };
  });

  return (
    <header className="site-bar glass-chrome" data-pagefind-ignore>
      <div className="site-frame site-toolbar">
        <a
          href={withBase('/')}
          className="mast-brand"
          aria-label="数字花园首页"
          aria-current={path === '/' ? 'page' : undefined}
        >
          <span className="brand-emblem">
            <Leaf className="size-5" aria-hidden="true" />
          </span>
          <span>数字花园</span>
        </a>
        <nav className="site-sections hidden items-center md:flex" aria-label="主导航">
          {links.map((item) => (
            <a href={item.url} key={item.label} aria-current={item.current}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="site-tools">
          <a
            className="site-search"
            href={withBase('/search/')}
            aria-current={path === '/search/' ? 'page' : undefined}
            aria-keyshortcuts="Meta+K Control+K"
            title="搜索（⌘K / Ctrl+K）"
          >
            <Search className="size-[18px]" aria-hidden="true" />
            <span className="sr-only min-[58rem]:not-sr-only">搜索</span>
            <kbd>Ctrl K</kbd>
          </a>
          <ThemeToggle />
          <details className="group relative md:hidden" data-mobile-nav>
            <summary className="grid size-11 cursor-pointer list-none place-items-center [&::-webkit-details-marker]:hidden">
              <span className="sr-only group-open:hidden">打开菜单</span>
              <span className="sr-only hidden group-open:block">关闭菜单</span>
              <Menu aria-hidden="true" className="size-5 group-open:hidden" />
              <X aria-hidden="true" className="hidden size-5 group-open:block" />
            </summary>
            <nav aria-label="移动端导航" className="site-popup">
              {links.map((item) => (
                <a href={item.url} key={item.label} aria-current={item.current}>
                  <item.icon className="size-[18px]" aria-hidden="true" />
                  {item.label}
                  {item.current && <Check className="ml-auto size-4" aria-hidden="true" />}
                </a>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
