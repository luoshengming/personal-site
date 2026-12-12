import type { MetadataRoute } from 'next';
import { collectTags, getNoteSeries, getPublishedNotes, getPublishedProjects } from '@/lib/content';
import { absoluteUrl } from '@/lib/url';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const notes = getPublishedNotes();
  const projects = getPublishedProjects();
  const series = getNoteSeries(notes);
  const tags = collectTags(notes, projects);

  return [
    { url: absoluteUrl('/') },
    { url: absoluteUrl('/notes/') },
    ...series.map((group) => ({
      url: absoluteUrl(`/notes/series/${group.id}/`),
    })),
    ...notes.map((note) => ({
      url: absoluteUrl(`/notes/${note.id}/`),
    })),
    { url: absoluteUrl('/projects/') },
    ...projects.map((project) => ({
      url: absoluteUrl(`/projects/${project.id}/`),
    })),
    ...tags.map(({ name }) => ({
      url: absoluteUrl(`/tags/${encodeURIComponent(name)}/`),
    })),
    { url: absoluteUrl('/observatory/') },
    { url: absoluteUrl('/subscribe/') },
  ];
}
