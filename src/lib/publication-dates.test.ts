import { describe, expect, it } from "vitest";
import { publicationDates } from "@/lib/publication-dates";

const date = "2026-11-27T21:00:00+08:00";

describe("publication dates", () => {
  it("preserves original-only notes", () => {
    expect(publicationDates.parse({ date })).toEqual({ date: new Date(date) });
  });

  it.each([date, "2026-11-28", new Date("2026-11-29")])(
    "accepts a simultaneous or subsequent revision %s",
    (updated) => {
      expect(publicationDates.parse({ date, updated }).updated).toEqual(
        new Date(updated),
      );
    },
  );

  it.each(["2026-11-27T12:59:59Z", "2026-11-31", "", null])(
    "rejects an earlier or malformed revision %s",
    (updated) => {
      const result = publicationDates.safeParse({ date, updated });
      expect(result.error?.issues[0]?.path).toEqual(["updated"]);
    },
  );
});
