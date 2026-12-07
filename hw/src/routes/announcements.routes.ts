import { Router } from "express";
import {
  getAnnouncementsQuerySchema,
  announcementIdSchema,
  postAnnouncementsSchema,
  patchAnnouncementsIdSchema,
} from "../validators/announcements.validator.ts";
import authenticate from "../middleware/authenticate.ts";
import { updateAnnouncementController } from "../controllers/announcements.controller.ts";
import { validateBody } from "../middleware/validate.ts";

const announcementsRouter = Router();

// announcementsRouter.get("/", allAnnouncementsController);
// announcementsRouter.get("/:id", getAnnouncementController);
// announcementsRouter.post("/", authenticate, createAnnouncementController);
announcementsRouter.patch(
  "/:id",
  authenticate,
  validateBody(patchAnnouncementsIdSchema),
  updateAnnouncementController,
);
// announcementsRouter.delete("/:id", authenticate, deleteAnnouncementController);

export default announcementsRouter;
