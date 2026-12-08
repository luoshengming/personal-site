import { describe, expect, it } from "vitest";
import { fetchGitHubRepos } from "./github";

describe("fetchGitHubRepos", () => {
  it("parses repos and filters forks", async () => {
    const repos = await fetchGitHubRepos("luoshengming");

    expect(repos.map((repo) => repo.name)).toEqual(["personal-site"]);
    expect(repos[0]?.html_url).toContain("github.com");
  });
});
