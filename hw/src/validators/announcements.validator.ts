import { z } from "zod";

export const getAnnouncementsQuerySchema = z.object({
  search: z.string().optional(),
  sort: z.enum(["newest", "oldest"]).default("newest"),
  page: z.coerce.number().int().positive().default(1),
});

export const announcementIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});
