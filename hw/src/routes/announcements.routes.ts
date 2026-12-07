import { Router } from "express";
import {
  getAnnouncementsQuerySchema,
  announcementIdSchema,
} from "../validators/announcements.validator.ts";
import authenticate from "../middleware/authenticate.ts";

const announcementsRouter = Router();

// announcementsRouter.get("/", allAnnouncementsController);
// announcementsRouter.get("/:id", getAnnouncementController);
// announcementsRouter.post("/", authenticate, createAnnouncementController);
// announcementsRouter.patch("/:id", authenticate, updateAnnouncementController);
// announcementsRouter.delete("/:id", authenticate, deleteAnnouncementController);

export default announcementsRouter;
