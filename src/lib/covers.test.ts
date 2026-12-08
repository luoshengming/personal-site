import { describe, expect, it } from "vitest";
import { assertCoverName, coverNameFromSource } from "@/lib/covers";
import { resolveCover } from "@/lib/note-cover";

describe("coverNameFromSource", () => {
  it("accepts known cover files regardless of their directory", () => {
    expect(
      coverNameFromSource("../../assets/covers/mountain-valley.webp"),
    ).toBe("mountain-valley");
    expect(coverNameFromSource("reading-window.webp")).toBe("reading-window");
  });

  it("rejects typos and unknown covers", () => {
    expect(coverNameFromSource("../../assets/covers/mountain-vally.webp")).toBe(
      undefined,
    );
    expect(coverNameFromSource("../../assets/covers/unknown.webp")).toBe(
      undefined,
    );
  });
});

describe("assertCoverName", () => {
  it("returns the cover name and reports the offending content", () => {
    expect(
      assertCoverName("../covers/river-bridge.webp", "notes/demo.mdx"),
    ).toBe("river-bridge");
    expect(() =>
      assertCoverName("../covers/river-brige.webp", "notes/demo.mdx"),
    ).toThrow('Unknown cover "../covers/river-brige.webp" in notes/demo.mdx');
  });
});

describe("resolveCover", () => {
  it("falls back to the valley only when the cover is absent", () => {
    expect(resolveCover(undefined, "自定义 alt")).toMatchObject({
      name: "mountain-valley",
      alt: "自定义 alt",
    });
  });

  it("keeps an explicit cover and refuses an unknown one", () => {
    expect(resolveCover("../covers/field-notebook.webp", "封面")).toMatchObject(
      {
        name: "field-notebook",
        alt: "封面",
      },
    );
    expect(() => resolveCover("../covers/not-a-cover.webp", "封面")).toThrow(
      'Unknown cover "../covers/not-a-cover.webp"',
    );
  });
});
