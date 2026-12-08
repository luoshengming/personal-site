import { site } from "@/data/site";

export const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "")
  .trim()
  .replace(/\/+$/, "");

export const siteOrigin = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || site.url
).replace(/\/+$/, "");

export function withBase(path: string): string {
  if (/^(?:[a-z]+:)?\/\//.test(path) || path.startsWith("#")) {
    return path;
  }

  const normalized = path.replace(/^\/+/, "");

  if (!normalized) {
    return `${basePath}/`;
  }

  return `${basePath}/${normalized}`;
}

export function absoluteUrl(
  path: string,
  origin: URL | string = siteOrigin,
): string {
  return new URL(withBase(path), origin).toString();
}

export function metadataBase(): URL {
  return new URL(`${siteOrigin}${basePath}/`);
}

export const topicDirectory = "/search/#topics";

export function topicUrl(tag: string): string {
  return withBase(`/tags/${encodeURIComponent(tag)}/`);
}
