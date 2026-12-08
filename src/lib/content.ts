import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { VFile } from "vfile";
import { matter } from "vfile-matter";
import { z } from "zod";
import { assertCoverName } from "@/lib/covers";
import { publicationDates } from "@/lib/publication-dates";

const contentRoot = join(process.cwd(), "src", "content");

const coverSchema = z.object({
  src: z.string(),
  alt: z.string().trim().min(1),
});

const noteSchema = publicationDates.safeExtend({
  title: z.string(),
  description: z.string(),
  cover: coverSchema.optional(),
  series: z.string().optional(),
  project: z.string().optional(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
  featured: z.boolean().default(false),
});

const projectSchema = z.object({
  title: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  tags: z.array(z.string()).default([]),
  status: z.enum(["持续迭代", "维护中", "构建中"]).default("持续迭代"),
  href: z.union([z.url(), z.string().regex(/^\/(?!\/)/)]).optional(),
  repo: z.url().optional(),
  order: z.number().default(0),
  draft: z.boolean().default(false),
});

const seriesSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
});

export type NoteData = z.infer<typeof noteSchema>;
export type ProjectData = z.infer<typeof projectSchema>;
export type SeriesData = z.infer<typeof seriesSchema>;

export type Note = {
  id: string;
  file: string;
  body: string;
  data: NoteData;
};

export type Project = {
  id: string;
  file: string;
  body: string;
  data: ProjectData;
};

export type NoteSeries = {
  id: string;
  data: SeriesData;
  notes: Note[];
};

export type TagSummary = {
  name: string;
  count: number;
};

export const isDevelopment = process.env.NODE_ENV === "development";

function walk(directory: string): string[] {
  const entries = readdirSync(directory, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return walk(path);
    return entry.isFile() ? [path] : [];
  });
}

function entryId(file: string, base: string): string {
  return relative(base, file)
    .replace(/\.[^.]+$/, "")
    .split(sep)
    .join("/");
}

function readMarkdownCollection<Data>(
  folder: string,
  schema: z.ZodType<Data>,
): Array<{ id: string; file: string; body: string; data: Data }> {
  const base = join(contentRoot, folder);
  return walk(base)
    .filter((file) => /\.(md|mdx)$/.test(file))
    .map((file) => {
      const virtual = new VFile({
        path: file,
        value: readFileSync(file, "utf8"),
      });
      matter(virtual, { strip: true });
      const result = schema.safeParse(virtual.data.matter);
      if (!result.success) {
        throw new Error(
          `Invalid frontmatter in ${relative(contentRoot, file)}: ${result.error.message}`,
        );
      }
      return {
        id: entryId(file, base),
        file: relative(base, file).split(sep).join("/"),
        body: String(virtual),
        data: result.data,
      };
    });
}

function readSeriesCollection(): Array<{ id: string; data: SeriesData }> {
  const base = join(contentRoot, "series");
  return walk(base)
    .filter((file) => file.endsWith(".json"))
    .map((file) => {
      const parsed = seriesSchema.safeParse(
        JSON.parse(readFileSync(file, "utf8")),
      );
      if (!parsed.success) {
        throw new Error(
          `Invalid series in ${relative(contentRoot, file)}: ${parsed.error.message}`,
        );
      }
      return { id: entryId(file, base), data: parsed.data };
    });
}

export const notes: Note[] = readMarkdownCollection("notes", noteSchema);
for (const note of notes) {
  if (note.data.cover) {
    assertCoverName(note.data.cover.src, `notes/${note.file}`);
  }
}
export const projects: Project[] = readMarkdownCollection(
  "projects",
  projectSchema,
);
export const seriesEntries = readSeriesCollection();

export function getPublishedNotes(): Note[] {
  return notes
    .filter((note) => isDevelopment || !note.data.draft)
    .sort(
      (a, b) =>
        b.data.date.getTime() - a.data.date.getTime() ||
        b.id.localeCompare(a.id, "en"),
    );
}

export function getPublishedProjects(): Project[] {
  return projects
    .filter((project) => isDevelopment || !project.data.draft)
    .sort((a, b) => {
      if (a.data.order !== b.data.order) {
        return a.data.order - b.data.order;
      }

      return b.data.date.getTime() - a.data.date.getTime();
    });
}

export function getNoteSeries(notes: Note[]): NoteSeries[] {
  const groups = new Map(
    seriesEntries.map((entry) => [entry.id, { ...entry, notes: [] as Note[] }]),
  );
  // The archive is newest first. A series reads from its first installment.
  for (const note of notes.toReversed()) {
    if (!note.data.series) continue;
    const group = groups.get(note.data.series);
    if (!group)
      throw new Error(`Unknown series "${note.data.series}" in ${note.id}`);
    group.notes.push(note);
  }
  return [...groups.values()].filter((group) => group.notes.length > 0);
}

export function collectTags(notes: Note[], projects: Project[]): TagSummary[] {
  const counts = new Map<string, number>();

  for (const entry of [...notes, ...projects]) {
    for (const tag of new Set(entry.data.tags)) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
}
