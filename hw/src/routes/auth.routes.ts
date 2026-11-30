import { Router } from "express";

import { validateBody } from "../middleware/validate.ts";
import authenticate from "../middleware/authenticate.ts";

import {
  registerSchema,
  loginSchema,
  refreshShema,
} from "../validators/auth.validator.ts";

import { register } from "../controllers/auth.controller.ts";

const authRouter = Router();

authRouter.post("/register", validateBody(registerSchema), register);

authRouter.post("/login", validateBody(loginSchema), login);

authRouter.post("/refresh", validateBody(refreshShema), refresh);

// authRouter.get("/me")

// authRouter.post("/logout")

// export default authRouter;
