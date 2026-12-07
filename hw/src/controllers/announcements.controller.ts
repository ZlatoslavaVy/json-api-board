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
  res.status(501).json({ message: "Not implemented" });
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
