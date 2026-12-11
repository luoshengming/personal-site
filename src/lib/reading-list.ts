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
