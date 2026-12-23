import { site } from '@/data/site';

function withoutTrailingSlashes(value: string): string {
  let end = value.length;
  while (end > 0 && value[end - 1] === '/') end--;
  return value.slice(0, end);
}

export const basePath = withoutTrailingSlashes((process.env.NEXT_PUBLIC_BASE_PATH ?? '').trim());

export const siteOrigin = withoutTrailingSlashes(
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || site.url,
);

export function withBase(path: string): string {
  if (/^(?:[a-z]+:)?\/\//.test(path) || path.startsWith('#')) {
    return path;
  }

  const normalized = path.replace(/^\/+/, '');

  if (!normalized) {
    return `${basePath}/`;
  }

  return `${basePath}/${normalized}`;
}

export function absoluteUrl(path: string, origin: URL | string = siteOrigin): string {
  return new URL(withBase(path), origin).toString();
}

export function metadataBase(): URL {
  return new URL(`${siteOrigin}${basePath}/`);
}

export const topicDirectory = '/search/#topics';

export function topicUrl(tag: string): string {
  return withBase(`/tags/${encodeURIComponent(tag)}/`);
}
