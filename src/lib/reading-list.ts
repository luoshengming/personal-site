import { basePath } from '@/lib/url';

const prefix = `garden:${basePath}/saved:`;

export function isSaved(id: string): boolean {
  try {
    return localStorage.getItem(prefix + id) === '1';
  } catch {
    return false;
  }
}

export function setSaved(id: string, saved: boolean): void {
  if (saved) localStorage.setItem(prefix + id, '1');
  else localStorage.removeItem(prefix + id);
  window.dispatchEvent(new Event('garden:reading-list'));
}

export function observeReadingList(refresh: () => void): () => void {
  refresh();
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key.startsWith(prefix)) refresh();
  };
  window.addEventListener('garden:reading-list', refresh);
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener('garden:reading-list', refresh);
    window.removeEventListener('pageshow', refresh);
    window.removeEventListener('storage', onStorage);
  };
}

const positionKey = `garden:${basePath}/position`;

export function rememberPosition(id: string, slug: string, section: string): void {
  try {
    localStorage.setItem(positionKey, JSON.stringify({ id, slug, section }));
  } catch {
    // Navigation and the outline also work when storage is disabled.
  }
}

export function readingPosition(notes: { id: string; title: string }[]) {
  try {
    const position: unknown = JSON.parse(localStorage.getItem(positionKey) ?? 'null');
    if (
      !position ||
      typeof position !== 'object' ||
      !('id' in position) ||
      !('slug' in position) ||
      typeof position.slug !== 'string' ||
      !('section' in position) ||
      typeof position.section !== 'string'
    )
      return null;
    const note = notes.find((entry) => entry.id === position.id);
    if (!note || !position.slug || !position.section) return null;
    return { ...note, slug: encodeURIComponent(position.slug), section: position.section };
  } catch {
    return null;
  }
}

export function clearPosition(): void {
  try {
    localStorage.removeItem(positionKey);
  } catch {
    // The home page can still dismiss the link in this tab.
  }
}
