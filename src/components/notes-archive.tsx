"use client";

import { Bookmark } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { NoteCard } from "@/components/note-card";
import { SaveNote } from "@/components/save-note";
import type { Note } from "@/lib/content";
import { archiveYear } from "@/lib/date";
import { isSaved, observeReadingList } from "@/lib/reading-list";

type Props = {
  notes: Note[];
};

export function NotesArchive({ notes }: Props) {
  const [enhanced, setEnhanced] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const list = useRef<HTMLDivElement>(null);
  const pendingRow = useRef<string | null>(null);
  const savedView = useRef<HTMLButtonElement>(null);
  const allView = useRef<HTMLButtonElement>(null);

  const years = useMemo(() => {
    const groups = new Map<string, Note[]>();
    for (const note of notes) {
      const year = archiveYear(note.data.date);
      groups.set(year, [...(groups.get(year) ?? []), note]);
    }
    return [...groups];
  }, [notes]);

  useEffect(() => {
    setEnhanced(true);
    const sync = () => {
      const active = document.activeElement;
      const row =
        active instanceof Element ? active.closest("[data-note-row]") : null;
      pendingRow.current =
        row instanceof HTMLElement ? (row.dataset.noteRow ?? null) : null;
      setSavedIds(
        new Set(
          notes.filter((note) => isSaved(note.id)).map((note) => note.id),
        ),
      );
      setSavedOnly(window.location.hash === "#saved");
    };
    const syncView = () => setSavedOnly(window.location.hash === "#saved");
    const cleanup = observeReadingList(sync);
    window.addEventListener("hashchange", syncView);
    window.addEventListener("popstate", sync);
    return () => {
      cleanup();
      window.removeEventListener("hashchange", syncView);
      window.removeEventListener("popstate", sync);
    };
  }, [notes]);

  useEffect(() => {
    if (!savedOnly || !pendingRow.current) return;
    if (!savedIds.has(pendingRow.current)) {
      savedView.current?.focus();
      pendingRow.current = null;
    }
  }, [savedIds, savedOnly]);

  const selectView = (saved: boolean) => {
    const url = new URL(window.location.href);
    url.hash = saved ? "saved" : "";
    if (url.href !== window.location.href) {
      window.history.pushState(null, "", url);
    }
    setSavedOnly(saved);
  };

  const visibleCount = savedOnly
    ? notes.filter((note) => savedIds.has(note.id)).length
    : notes.length;
  const empty = savedOnly && visibleCount === 0;

  return (
    <div id="saved" ref={list}>
      <h2 className="sr-only">笔记列表</h2>
      <div data-list-controls hidden={!enhanced}>
        <fieldset className="list-switch" aria-label="筛选笔记">
          <button
            type="button"
            data-view="all"
            aria-pressed={!savedOnly}
            ref={allView}
            onClick={() => selectView(false)}
          >
            全部笔记 <span>{notes.length}</span>
          </button>
          <button
            type="button"
            data-view="saved"
            aria-pressed={savedOnly}
            ref={savedView}
            onClick={() => selectView(true)}
          >
            <Bookmark aria-hidden="true" className="size-3.5" /> 稍后读{" "}
            <span>{savedIds.size}</span>
          </button>
        </fieldset>
      </div>
      <p className="sr-only" role="status">
        {savedOnly
          ? `稍后读，共 ${visibleCount} 篇`
          : `全部笔记，共 ${notes.length} 篇`}
      </p>
      <div hidden={!empty} className="border-b border-border py-12">
        <h3 className="font-serif text-2xl">还没有收藏的笔记</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          轻点笔记旁的书签，就能在这台设备上找到它。
        </p>
        <button
          type="button"
          className="text-action mt-3 cursor-pointer"
          onClick={() => {
            selectView(false);
            allView.current?.focus();
          }}
        >
          浏览全部笔记
        </button>
      </div>
      {years.map(([year, items]) => {
        const visible = items.filter(
          (note) => !savedOnly || savedIds.has(note.id),
        );
        if (visible.length === 0) return null;
        return (
          <section data-archive-year className="mt-6" key={year}>
            <h3 className="font-mono text-xs text-muted-foreground">{year}</h3>
            {visible.map((note) => (
              <div
                data-note-row={note.id}
                className="archive-row"
                key={note.id}
              >
                <NoteCard note={note} headingLevel="h4" />
                <SaveNote id={note.id} title={note.data.title} compact />
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
