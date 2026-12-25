import {
  extendZodWithOpenApi,
  OpenApiGeneratorV3,
  OpenAPIRegistry,
} from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { Category } from "../generated/prisma/enums.ts";
import {
  loginSchema,
  refreshSchema,
  registerSchema,
} from "./validators/auth.validator.ts";
import {
  announcementIdSchema,
  getAnnouncementsQuerySchema,
  patchAnnouncementsIdSchema,
  PER_PAGE,
  postAnnouncementsSchema,
} from "./validators/announcements.validator.ts";

extendZodWithOpenApi(z);

export const registry = new OpenAPIRegistry();

registry.registerComponent("securitySchemes", "bearerAuth", {
  type: "http",
  scheme: "bearer",
  bearerFormat: "JWT",
});

const secured = [{ bearerAuth: [] }];

// ---------- Request schemas ----------

const RegisterRequestSchema = registry.register(
  "RegisterRequest",
  registerSchema,
);
const LoginRequestSchema = registry.register("LoginRequest", loginSchema);
const RefreshRequestSchema = registry.register("RefreshRequest", refreshSchema);
const AnnouncementParamsSchema = registry.register(
  "AnnouncementParams",
  announcementIdSchema,
);
const AnnouncementsQuerySchema = registry.register(
  "AnnouncementsQuery",
  getAnnouncementsQuerySchema,
);
const CreateAnnouncementRequestSchema = registry.register(
  "CreateAnnouncementRequest",
  postAnnouncementsSchema,
);
const UpdateAnnouncementRequestSchema = registry.register(
  "UpdateAnnouncementRequest",
  patchAnnouncementsIdSchema,
);

// ---------- Response schemas ----------

const UserSchema = registry.register(
  "User",
  z.object({
    id: z.number().int().openapi({ example: 1 }),
    username: z.string().openapi({ example: "olena_koval" }),
    email: z
      .string()
      .openapi({ format: "email", example: "olena@example.com" }),
    name: z.string().openapi({ example: "Олена" }),
  }),
);

const UserProfileSchema = registry.register(
  "UserProfile",
  UserSchema.extend({
    createdAt: z.string().openapi({
      format: "date-time",
      example: "2025-01-10T12:00:00.000Z",
    }),
  }),
);

const TokenPairSchema = registry.register(
  "TokenPair",
  z.object({
    accessToken: z.string().openapi({ example: "eyJhbGci..." }),
    refreshToken: z.string().openapi({ example: "eyJhbGci..." }),
  }),
);

const AuthResponseSchema = registry.register(
  "AuthResponse",
  TokenPairSchema.extend({
    user: UserSchema,
  }),
);

const AnnouncementSchema = registry.register(
  "Announcement",
  z.object({
    id: z.number().int().openapi({ example: 1 }),
    title: z.string().openapi({ example: "Кавомашина DeLonghi" }),
    description: z
      .string()
      .openapi({ example: "Автоматична кавомашина у чудовому стані" }),
    price: z.number().openapi({ example: 12500 }),
    category: z.enum(Category).openapi({ example: "sale" }),
    createdAt: z.string().openapi({
      format: "date-time",
      example: "2025-01-10T12:00:00.000Z",
    }),
    updatedAt: z.string().openapi({
      format: "date-time",
      example: "2025-01-10T12:00:00.000Z",
    }),
    user: UserSchema,
  }),
);

const AnnouncementListSchema = registry.register(
  "AnnouncementList",
  z.object({
    data: z.array(AnnouncementSchema),
    pagination: z.object({
      total: z.number().int().openapi({ example: 23 }),
      page: z.number().int().openapi({ example: 1 }),
      totalPages: z.number().int().openapi({ example: 3 }),
      perPage: z.number().int().openapi({ example: PER_PAGE }),
    }),
  }),
);

const ErrorSchema = registry.register(
  "Error",
  z.object({
    error: z.string().openapi({ example: "Invalid credentials" }),
    details: z.any().optional(),
  }),
);

const json = (schema: z.ZodType, description: string) => ({
  description,
  content: { "application/json": { schema } },
});

const validationErr = json(ErrorSchema, "Validation failed");
const unauthorizedErr = json(ErrorSchema, "Missing, invalid or expired token");
const forbiddenErr = json(ErrorSchema, "Access denied");
const notFoundErr = json(ErrorSchema, "Resource not found");

// ---------- Auth paths ----------

registry.registerPath({
  method: "post",
  path: "/auth/register",
  tags: ["Auth"],
  summary: "Register a new user",
  request: {
    body: { required: true, ...json(RegisterRequestSchema, "New user data") },
  },
  responses: {
    201: json(AuthResponseSchema, "User registered and token pair issued"),
    400: validationErr,
    409: json(ErrorSchema, "Username or email already taken"),
  },
});

registry.registerPath({
  method: "post",
  path: "/auth/login",
  tags: ["Auth"],
  summary: "Log in with username and password",
  request: {
    body: { required: true, ...json(LoginRequestSchema, "User credentials") },
  },
  responses: {
    200: json(AuthResponseSchema, "Logged in, token pair issued"),
    400: validationErr,
    401: json(ErrorSchema, "Invalid credentials"),
  },
});

registry.registerPath({
  method: "post",
  path: "/auth/refresh",
  tags: ["Auth"],
  summary: "Refresh access and refresh tokens (token rotation)",
  request: {
    body: { required: true, ...json(RefreshRequestSchema, "Refresh token") },
  },
  responses: {
    200: json(TokenPairSchema, "New token pair issued"),
    400: validationErr,
    401: json(ErrorSchema, "Invalid or revoked refresh token"),
  },
});

registry.registerPath({
  method: "post",
  path: "/auth/logout",
  tags: ["Auth"],
  summary: "Log out (invalidate current user refresh tokens)",
  security: secured,
  responses: {
    204: { description: "Logged out" },
    401: unauthorizedErr,
  },
});

registry.registerPath({
  method: "get",
  path: "/auth/me",
  tags: ["Auth"],
  summary: "Get current authenticated user profile",
  security: secured,
  responses: {
    200: json(UserProfileSchema, "Current user profile"),
    401: unauthorizedErr,
    404: notFoundErr,
  },
});

// ---------- Announcements paths ----------

registry.registerPath({
  method: "get",
  path: "/announcements",
  tags: ["Announcements"],
  summary: "List announcements with pagination, search and sorting",
  request: { query: AnnouncementsQuerySchema },
  responses: {
    200: json(AnnouncementListSchema, "Paginated announcements"),
    400: validationErr,
  },
});

registry.registerPath({
  method: "get",
  path: "/announcements/{id}",
  tags: ["Announcements"],
  summary: "Get announcement by ID",
  request: { params: AnnouncementParamsSchema },
  responses: {
    200: json(AnnouncementSchema, "Announcement details with author"),
    400: validationErr,
    404: notFoundErr,
  },
});

registry.registerPath({
  method: "post",
  path: "/announcements",
  tags: ["Announcements"],
  summary: "Create a new announcement",
  security: secured,
  request: {
    body: {
      required: true,
      ...json(CreateAnnouncementRequestSchema, "Announcement data"),
    },
  },
  responses: {
    201: json(AnnouncementSchema, "Announcement created"),
    400: validationErr,
    401: unauthorizedErr,
  },
});

registry.registerPath({
  method: "patch",
  path: "/announcements/{id}",
  tags: ["Announcements"],
  summary: "Partially update own announcement",
  security: secured,
  request: {
    params: AnnouncementParamsSchema,
    body: {
      required: true,
      ...json(UpdateAnnouncementRequestSchema, "Fields to update"),
    },
  },
  responses: {
    200: json(AnnouncementSchema, "Announcement updated"),
    400: validationErr,
    401: unauthorizedErr,
    403: forbiddenErr,
    404: notFoundErr,
  },
});

registry.registerPath({
  method: "delete",
  path: "/announcements/{id}",
  tags: ["Announcements"],
  summary: "Delete own announcement",
  security: secured,
  request: { params: AnnouncementParamsSchema },
  responses: {
    204: { description: "Announcement deleted" },
    400: validationErr,
    401: unauthorizedErr,
    403: forbiddenErr,
    404: notFoundErr,
  },
});

export function generateOpenApiDocument() {
  const generator = new OpenApiGeneratorV3(registry.definitions);

  return generator.generateDocument({
    openapi: "3.0.0",
    info: {
      title: "Announcements Board API",
      version: "1.0.0",
      description:
        "JSON REST API for an announcements board with JWT authentication, token rotation and ownership checks",
    },
    servers: [{ url: "http://localhost:3000" }],
  });
}
