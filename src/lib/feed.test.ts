import { describe, expect, it } from "vitest";
import type { Note } from "@/lib/content";
import { noteFeed } from "@/lib/feed";

const note = {
  id: "demo",
  file: "demo.md",
  body: "",
  data: {
    title: `A & B <C> "D" 'E'`,
    description: "R&D <script>",
    date: new Date("2026-11-27T00:00:00Z"),
    tags: ["a&b", "<tag>"],
  },
} as Note;

describe("noteFeed", () => {
  it("escapes every XML metacharacter in titles, descriptions and tags", () => {
    const xml = noteFeed([note], "T & <U>", `D > "Q" 'R'`, "/rss.xml");
    expect(xml).toContain(
      "<title>A &amp; B &lt;C&gt; &quot;D&quot; &apos;E&apos;</title>",
    );
    expect(xml).toContain("<description>R&amp;D &lt;script&gt;</description>");
    expect(xml).toContain("<category>a&amp;b</category>");
    expect(xml).toContain("<category>&lt;tag&gt;</category>");
    expect(xml).toContain("<title>T &amp; &lt;U&gt;</title>");
    expect(xml).toContain(
      "<description>D &gt; &quot;Q&quot; &apos;R&apos;</description>",
    );
    expect(xml).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;)/);
  });
});
