import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { NoteByline } from "@/components/note-byline";
import { pageMetadata } from "@/lib/seo";

const date = new Date("2026-11-27");
const updated = new Date("2026-12-01");
const title = "示例笔记";
const description = "用于验证日期与署名的静态输出。";

afterEach(cleanup);

describe("note attribution", () => {
  it.each([undefined, updated])(
    "renders the same publication record for readers and crawlers (revision %s)",
    (modified) => {
      const { container } = render(
        <NoteByline date={date} updated={modified} minutes={3} />,
      );
      expect(container).toHaveTextContent("luoshengming");
      expect(container).toHaveTextContent("发布于");
      expect(container.querySelector("time")?.dateTime).toBe(
        date.toISOString(),
      );
      if (modified) {
        expect(container).toHaveTextContent("修订于");
        expect(
          [...container.querySelectorAll("time")].map(
            (element) => element.dateTime,
          ),
        ).toContain(modified.toISOString());
      } else {
        expect(container).not.toHaveTextContent("修订于");
      }

      const metadata = pageMetadata({
        title,
        description,
        path: "/notes/example/",
        type: "article",
        published: date,
        modified,
        tags: ["测试"],
      });
      expect(metadata.openGraph).toMatchObject({
        type: "article",
        publishedTime: date.toISOString(),
        tags: ["测试"],
      });
      expect(metadata.alternates?.canonical).toBe("/notes/example/");
      if (modified) {
        expect(metadata.openGraph).toMatchObject({
          modifiedTime: modified.toISOString(),
        });
      } else {
        expect(metadata.openGraph).not.toHaveProperty("modifiedTime");
      }
    },
  );

  it("keeps the author link and reading time available to readers", () => {
    render(<NoteByline date={date} minutes={3} />);
    expect(screen.getByRole("link", { name: "luoshengming" })).toHaveAttribute(
      "rel",
      "author",
    );
    expect(screen.getByText(/3 分钟阅读/)).toBeInTheDocument();
  });
});
