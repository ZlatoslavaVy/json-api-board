import { z } from "zod";

export const getAnnouncementsQuerySchema = z.object({
  search: z.string().optional(),
  sort: z.enum(["newest", "oldest"]).default("newest"),
  page: z.coerce.number().int().positive().default(1),
});

export const announcementIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const postAnnouncementsSchema = z.object({
  title: z.string().min(5).max(50),
  description: z.string().min(10),
  price: z.number().positive(),
  category: z.enum(["sale", "service", "job", "other"]),
});

export type PostAnnouncementsBody = z.infer<typeof postAnnouncementsSchema>;

export const patchAnnouncementsIdSchema = postAnnouncementsSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    error: "At least one field is required",
  });

export type PatchAnnouncementsIdBody = z.infer<
  typeof patchAnnouncementsIdSchema
>;
