import { ProjectCard } from '@/components/project-card';
import { SectionHeading } from '@/components/section-heading';
import { TopicLinks } from '@/components/topic-links';
import { getPublishedProjects } from '@/lib/content';
import { JsonLd, jsonLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  path: '/projects/',
  title: '项目',
  description: 'luoshengming 正在构建的项目和实验。',
});

export default function ProjectsPage() {
  const projects = getPublishedProjects();
  return (
    <section className="mx-auto w-full max-w-6xl px-5 pb-16 pt-16 sm:px-8 sm:pt-20">
      <SectionHeading as="h1" title="项目" />

      <div className="mt-7">
        <TopicLinks
          label="项目主题"
          topics={projects.flatMap((project) => project.data.tags.slice(0, 1))}
        />
      </div>
      <div className="mt-4 max-w-3xl">
        {projects.map((project) => (
          <ProjectCard heading="h2" project={project} key={project.id} />
        ))}
      </div>
      <JsonLd
        data={jsonLd({
          schemaType: 'CollectionPage',
          title: '项目',
          description: 'luoshengming 正在构建的项目和实验。',
          path: '/projects/',
        })}
      />
    </section>
  );
}
