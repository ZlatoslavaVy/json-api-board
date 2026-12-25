import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { Category } from "../../generated/prisma/enums.ts";

extendZodWithOpenApi(z);

export const PER_PAGE = 10;
// обмеження MAX_DB_INT для id (захист від 500 при великих числах у URL)
const MAX_DB_INT = 2_147_483_647;

export const getAnnouncementsQuerySchema = z.object({
  search: z.string().trim().optional(),
  sort: z.enum(["newest", "oldest"]).default("newest"),
  page: z.coerce.number().int().positive().default(1),
});

export type GetAnnouncementsQuery = z.infer<typeof getAnnouncementsQuerySchema>;

export const announcementIdSchema = z.object({
  id: z.coerce.number().int().positive().max(MAX_DB_INT),
});

export type AnnouncementIdParams = z.infer<typeof announcementIdSchema>;

export const postAnnouncementsSchema = z.object({
  title: z.string().trim().min(5).max(50),
  description: z.string().trim().min(10),
  price: z.number().positive(),
  category: z.enum(Category),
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
