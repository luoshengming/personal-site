import { ChevronRight } from 'lucide-react';
import type { Project } from '@/lib/content';
import { withBase } from '@/lib/url';

type Props = { project: Project; heading?: 'h2' | 'h3' };

export function ProjectCard({ project, heading: Heading = 'h3' }: Readonly<Props>) {
  return (
    <a className="project-entry" href={withBase(`/projects/${project.id}/`)}>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <Heading className="font-serif text-xl font-semibold">{project.data.title}</Heading>
        <span className="project-status">{project.data.status}</span>
      </div>
      <p>{project.data.description}</p>
      <ChevronRight className="project-chevron size-4" aria-hidden="true" />
    </a>
  );
}
