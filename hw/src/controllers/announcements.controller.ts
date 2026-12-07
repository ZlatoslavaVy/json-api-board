import type { Request, Response } from "express";
import prisma from "../../prisma/client.ts";
import type {
  PostAnnouncementsBody,
  PatchAnnouncementsIdBody,
} from "../validators/announcements.validator.ts";

export const allAnnouncementsController = async (
  req: Request,
  res: Response,
) => {
  res.status(501).json({ message: "Not implemented" });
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
  res.status(501).json({ message: "Not implemented" });
};

export const deleteAnnouncementController = async (
  req: Request,
  res: Response,
) => {
  res.status(501).json({ message: "Not implemented" });
};
