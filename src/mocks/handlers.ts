import { HttpResponse, http } from "msw";

const repo = (overrides: Record<string, unknown>) => ({
  id: 1,
  name: "personal-site",
  description: "个人网站",
  html_url: "https://github.com/luoshengming/personal-site",
  stargazers_count: 12,
  language: "TypeScript",
  updated_at: "2026-12-01T00:00:00Z",
  fork: false,
  ...overrides,
});

export const handlers = [
  http.get("https://api.github.com/users/:username/repos", () =>
    HttpResponse.json([
      repo({}),
      repo({
        id: 2,
        name: "forked-thing",
        html_url: "https://github.com/luoshengming/forked-thing",
        fork: true,
      }),
    ]),
  ),
];
