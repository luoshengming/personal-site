import { describe, expect, it } from "vitest";
import {
  assertNoteProjects,
  projectReferenceIds,
} from "@/lib/project-reference";

function note(id: string, project?: string) {
  return { id, data: project ? { project } : {} };
}

const projects = [
  { id: "astro-garden", data: { draft: false } },
  { id: "unfinished", data: { draft: true } },
];

describe("projectReferenceIds", () => {
  it("excludes draft projects from production validation", () => {
    expect([...projectReferenceIds(projects, false)]).toEqual(["astro-garden"]);
    expect(() =>
      assertNoteProjects(
        [note("published-note", "unfinished")],
        projectReferenceIds(projects, false),
      ),
    ).toThrow('Unknown project "unfinished" in published-note');
  });

  it("keeps draft projects linkable during development", () => {
    expect([...projectReferenceIds(projects, true)]).toEqual([
      "astro-garden",
      "unfinished",
    ]);
    expect(() =>
      assertNoteProjects(
        [note("draft-note", "unfinished")],
        projectReferenceIds(projects, true),
      ),
    ).not.toThrow();
  });
});

describe("assertNoteProjects", () => {
  it("accepts known and absent references", () => {
    expect(() =>
      assertNoteProjects(
        [note("with-project", "astro-garden"), note("without-project")],
        ["astro-garden"],
      ),
    ).not.toThrow();
  });

  it("fails the build with the note id on an unknown reference", () => {
    expect(() =>
      assertNoteProjects([note("broken-note", "typo")], ["astro-garden"]),
    ).toThrow('Unknown project "typo" in broken-note');
  });
});
