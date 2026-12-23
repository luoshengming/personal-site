'use client';

import { Check, ChevronDown, Type } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { basePath } from '@/lib/url';

const sizes = [
  { value: 'standard', label: '标准字号' },
  { value: 'large', label: '大字号' },
  { value: 'extra', label: '特大字号' },
] as const;

type Size = (typeof sizes)[number]['value'];

const storageKey = `garden:${basePath}/font-size`;

function applySize(article: HTMLElement | null, size: Size) {
  if (article) article.dataset.fontSize = size;
}

function sizeLabel(size: Size): string {
  return sizes.find((entry) => entry.value === size)?.label ?? sizes[0].label;
}

export function FontPicker() {
  const [size, setSize] = useState<Size>('standard');
  const [open, setOpen] = useState(false);
  const [above, setAbove] = useState(false);
  const picker = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);

  useEffect(() => {
    const article = document.querySelector<HTMLElement>('article');
    function restore() {
      try {
        const saved = localStorage.getItem(storageKey);
        const next = sizes.find((entry) => entry.value === saved)?.value;
        setSize(next ?? 'standard');
        applySize(article, next ?? 'standard');
      } catch {
        // Reading preferences stay local to this page when storage is blocked.
      }
    }
    restore();
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === storageKey) restore();
    };
    const onPageShow = () => restore();
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', onPageShow);
    const onPointerDown = (event: PointerEvent) => {
      if (
        picker.current?.open &&
        event.target instanceof Node &&
        !picker.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', onPageShow);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  useEffect(() => {
    applySize(document.querySelector<HTMLElement>('article'), size);
  }, [size]);

  useEffect(() => {
    if (!open) return;
    const node = picker.current;
    if (!node) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        requestAnimationFrame(() => {
          if (!node.contains(document.activeElement)) {
            setOpen(false);
          }
        });
      }
      if (
        event.key === 'Escape' ||
        (event.key === 'Enter' && event.target instanceof HTMLInputElement)
      ) {
        event.preventDefault();
        setOpen(false);
        trigger.current?.focus({ preventScroll: true });
      }
    };
    node.addEventListener('keydown', onKeyDown);
    return () => node.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const closePicker = () => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };

  return (
    <details
      className="size-picker"
      data-font-picker
      open={open}
      data-above={above ? '' : undefined}
      ref={picker}
      onToggle={(event) => {
        const next = event.currentTarget.open;
        setOpen(next);
        if (!next) return;
        const element = trigger.current;
        const choices = picker.current?.querySelector<HTMLElement>('.choices');
        if (!element || !choices) return;
        const { top, bottom } = element.getBoundingClientRect();
        const below = document.documentElement.clientHeight - bottom;
        setAbove(below < choices.offsetHeight + 4 && top > below);
      }}
    >
      <summary ref={trigger}>
        <Type aria-hidden="true" className="size-4" />
        <span className="sr-only">正文字号，</span>
        <span className="current-size">{sizeLabel(size)}</span>
        <ChevronDown aria-hidden="true" className="chevron size-3" />
      </summary>
      <fieldset className="choices">
        <legend className="sr-only">正文字号</legend>
        {sizes.map(({ value, label }) => (
          <label key={value}>
            <input
              type="radio"
              name="reader-font-size"
              value={value}
              checked={size === value}
              onChange={() => {
                setSize(value);
                try {
                  localStorage.setItem(storageKey, value);
                } catch {
                  // The selected size still applies.
                }
              }}
              onClick={(event) => {
                if (event.detail > 0) closePicker();
              }}
            />
            <span>{label}</span>
            <Check aria-hidden="true" className="check size-4" />
          </label>
        ))}
      </fieldset>
    </details>
  );
}
