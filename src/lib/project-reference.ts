type NoteWithProject = {
  id: string;
  data: { project?: string };
};

type ProjectWithDraft = {
  id: string;
  data: { draft: boolean };
};

/**
 * Project ids that note pages can link to. Draft projects are rendered during
 * development only, so a published note that references one must fail the
 * production build instead of silently losing its project link.
 */
export function projectReferenceIds(
  projects: readonly ProjectWithDraft[],
  includeDrafts: boolean,
): Set<string> {
  return new Set(
    projects
      .filter((project) => includeDrafts || !project.data.draft)
      .map((project) => project.id),
  );
}

/** Fail the build on a typo instead of silently dropping the note's project link. */
export function assertNoteProjects(
  notes: readonly NoteWithProject[],
  projectIds: Iterable<string>,
): void {
  const known = new Set(projectIds);
  for (const note of notes) {
    const project = note.data.project;
    if (project && !known.has(project))
      throw new Error(`Unknown project "${project}" in ${note.id}`);
  }
}
