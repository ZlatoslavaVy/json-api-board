import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

export const registerSchema = z.object({
  username: z.string().trim().min(3).max(30),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(6),
  name: z.string().trim().min(2),
});

export type RegisterBody = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  username: z.string().min(1).max(30),
  password: z.string().min(1).max(128),
});

export type LoginBody = z.infer<typeof loginSchema>;

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export type RefreshBody = z.infer<typeof refreshSchema>;
