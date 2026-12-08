import type { Note } from "@/lib/content";
import { type CoverName, coverAssets, coverNameFromSource } from "@/lib/covers";

export type NoteCover = {
  name: CoverName;
  width: number;
  height: number;
  alt: string;
};

const defaultCover: NoteCover = {
  name: "mountain-valley",
  ...coverAssets["mountain-valley"],
  alt: "落日下的群峰与松林，溪流沿着山谷蜿蜒而下",
};

export function resolveCover(src: string | undefined, alt: string): NoteCover {
  if (!src) return { ...defaultCover, alt };
  const name = coverNameFromSource(src);
  if (!name) throw new Error(`Unknown cover "${src}"`);
  return { name, ...coverAssets[name], alt };
}

export function getNoteCover(note?: Note): NoteCover {
  return note?.data.cover
    ? resolveCover(note.data.cover.src, note.data.cover.alt)
    : defaultCover;
}
