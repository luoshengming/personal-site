'use client';

import { useEffect } from 'react';
import { rememberPosition } from '@/lib/reading-list';

export function TocTracker() {
  useEffect(() => {
    const links = new Map<string, HTMLAnchorElement[]>();
    for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-reading-toc] a[href]')) {
      const slug = link.getAttribute('href')?.slice(1);
      if (!slug) continue;
      const copies = links.get(slug) ?? [];
      copies.push(link);
      links.set(slug, copies);
    }
    const headings = [
      ...document.querySelectorAll<HTMLElement>('[data-reading-content] :is(h2, h3)[id]'),
    ].filter((heading) => links.has(heading.id));
    const first = headings[0];
    if (!first) return;

    const mobile = document.querySelector<HTMLDetailsElement>('details:has([data-reading-toc])');
    const label = mobile?.querySelector('[data-current-heading]');
    const onClick = (event: MouseEvent) => {
      if (!mobile) return;
      if (
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey &&
        event.target instanceof Element &&
        event.target.closest('a')
      )
        mobile.open = false;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (!mobile || event.key !== 'Escape' || !mobile.open) return;
      mobile.open = false;
      mobile.querySelector('summary')?.focus();
    };
    if (mobile) {
      mobile.dataset.enhanced = '';
      mobile.addEventListener('click', onClick);
      mobile.addEventListener('keydown', onKeyDown);
    }

    // Native fragment navigation can focus the heading without adding tab stops.
    for (const heading of headings) heading.tabIndex = -1;

    const noteId = document.querySelector<HTMLElement>('[data-reading-id]')?.dataset.readingId;
    let current = '';
    let frame = 0;

    function update() {
      frame = 0;
      const root = document.documentElement;
      // Match the native anchor offset, including the mobile disclosure.
      const line =
        Number.parseFloat(getComputedStyle(root).scrollPaddingTop) +
        Number.parseFloat(getComputedStyle(first).scrollMarginTop) +
        2;
      let active =
        headings.findLast((heading) => heading.getBoundingClientRect().top <= line) ?? first;
      if (window.scrollY > 0 && window.scrollY + root.clientHeight >= root.scrollHeight - 2) {
        // A short final section may never reach the top of the viewport.
        const target = document.querySelector<HTMLElement>(':target');
        active =
          target && links.has(target.id) && target.getBoundingClientRect().top >= line - 4
            ? target
            : headings[headings.length - 1];
      }
      if (active.id === current) return;
      for (const link of links.get(current) ?? []) link.removeAttribute('aria-current');
      const activeLinks = links.get(active.id) ?? [];
      for (const link of activeLinks) link.setAttribute('aria-current', 'location');
      const section = activeLinks[0]?.textContent?.trim() ?? '';
      if (label) label.textContent = section;
      // An article opened at its title must not displace an unfinished read.
      if (noteId && active !== first && section) rememberPosition(noteId, active.id, section);
      current = active.id;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', schedule);
    window.addEventListener('hashchange', schedule);
    const content = first.closest('[data-reading-content]');
    const observer = content ? new ResizeObserver(schedule) : undefined;
    if (content && observer) observer.observe(content);
    schedule();

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pageshow', schedule);
      window.removeEventListener('hashchange', schedule);
      observer?.disconnect();
      if (mobile) {
        mobile.removeEventListener('click', onClick);
        mobile.removeEventListener('keydown', onKeyDown);
      }
    };
  }, []);

  return null;
}
