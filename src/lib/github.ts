import { z } from "zod";

const repoSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  html_url: z.url(),
  stargazers_count: z.number(),
  language: z.string().nullable(),
  updated_at: z.iso.datetime({ offset: true }),
  fork: z.boolean(),
});

const reposSchema = z.array(repoSchema);

export type GitHubRepo = z.infer<typeof repoSchema>;

export async function fetchGitHubRepos(
  username: string,
  options: { signal?: AbortSignal } = {},
): Promise<GitHubRepo[]> {
  const response = await fetch(
    `https://api.github.com/users/${username}/repos?sort=updated&per_page=6&type=owner`,
    {
      headers: { Accept: "application/vnd.github+json" },
      signal: options.signal,
    },
  );

  if (!response.ok) {
    throw new Error(`GitHub API returned ${response.status}`);
  }

  const payload: unknown = await response.json();

  return reposSchema
    .parse(payload)
    .filter((repo) => !repo.fork)
    .slice(0, 4);
}
