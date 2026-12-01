import { Router } from "express";
import {
  getAnnouncementsQuerySchema,
  announcementIdSchema,
} from "../validators/announcements.validator.ts";

const router = Router();

// router.get("/", allAnnouncementsController);
// router.get("/:id", getAnnouncementController);
// router.post("/", createAnnouncementController);
// router.patch("/:id", updateAnnouncementController);
// router.delete("/:id", deleteAnnouncementController);

export default router;
