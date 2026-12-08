import { z } from "zod";

export const publicationDates = z
  .object({
    date: z.coerce.date(),
    updated: z
      .union([z.date(), z.iso.date(), z.iso.datetime({ offset: true })])
      .pipe(z.coerce.date())
      .optional(),
  })
  .refine(({ date, updated }) => !updated || updated >= date, {
    path: ["updated"],
    message: "修订时间不能早于发表时间",
  });
