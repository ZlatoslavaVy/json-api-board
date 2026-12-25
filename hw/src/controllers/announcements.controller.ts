import type { Request, Response } from "express";
import prisma from "../../prisma/client.ts";
import type { Prisma } from "../../generated/prisma/client.ts";
import {
  PER_PAGE,
  type AnnouncementIdParams,
  type GetAnnouncementsQuery,
  type PatchAnnouncementsIdBody,
  type PostAnnouncementsBody,
} from "../validators/announcements.validator.ts";

const announcementSelect = {
  id: true,
  title: true,
  description: true,
  price: true,
  category: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: { id: true, username: true, email: true, name: true },
  },
} as const;

async function ensureOwnership(
  id: number,
  userId: number,
  res: Response,
): Promise<boolean> {
  const existing = await prisma.announcement.findUnique({
    where: { id },
    select: { userId: true },
  });

  if (!existing) {
    res.status(404).json({ error: "Announcement not found" });
    return false;
  }

  if (existing.userId !== userId) {
    res.status(403).json({ error: "Access denied" });
    return false;
  }

  return true;
}

export const allAnnouncementsController = async (
  _req: Request,
  res: Response,
) => {
  const { search, sort, page } = res.locals.query as GetAnnouncementsQuery;
  const where: Prisma.AnnouncementWhereInput = search
    ? { title: { contains: search, mode: "insensitive" } }
    : {};
  const direction = sort === "oldest" ? "asc" : "desc";

  const [data, total] = await prisma.$transaction([
    prisma.announcement.findMany({
      where,
      select: announcementSelect,
      orderBy: [{ createdAt: direction }, { id: direction }],
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
    prisma.announcement.count({ where }),
  ]);
  return res.status(200).json({
    data,
    pagination: {
      total,
      page,
      totalPages: Math.ceil(total / PER_PAGE),
      perPage: PER_PAGE,
    },
  });
};

export const getAnnouncementController = async (
  req: Request,
  res: Response,
) => {
  res.status(501).json({ message: "Not implemented" });
};

export const createAnnouncementController = async (
  req: Request,
  res: Response,
) => {
  const { title, description, price, category } =
    req.body as PostAnnouncementsBody;

  const userId = Number(req.user?.sub);

  const announcement = await prisma.announcement.create({
    data: {
      title,
      description,
      price,
      category,
      userId,
    },
    include: {
      user: {
        select: { id: true, username: true, email: true, name: true },
      },
    },
  });
  return res.status(201).json(announcement);
};

export const updateAnnouncementController = async (
  req: Request,
  res: Response,
) => {
  const { id } = res.locals.params as { id: number };
  const { title, description, price, category } =
    req.body as PatchAnnouncementsIdBody;
  const announcement = await prisma.announcement.findUnique({
    where: { id },
  });
  if (!announcement) {
    return res.status(404).json({ message: "Announcement not found" });
  }
  if (announcement.userId !== Number(req.user?.sub)) {
    return res.status(403).json({ error: "Access denied" });
  }
  const updated = await prisma.announcement.update({
    where: { id },
    data: {
      title,
      description,
      price,
      category,
      include: {
        user: {
          select: {},
          id: true,
          username: true,
          email: true,
          name: true,
        },
      },
    },
  });
  res.status(200).json(updated);
};

export const deleteAnnouncementController = async (
  req: Request,
  res: Response,
) => {
  res.status(501).json({ message: "Not implemented" });
};
