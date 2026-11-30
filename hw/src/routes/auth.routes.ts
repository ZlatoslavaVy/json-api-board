import { Router } from "express";

import { validateBody } from "../middleware/validate.ts";
import authenticate from "../middleware/authenticate.ts";

import { registerSchema } from "../validators/auth.validator.ts";

import { register } from "../controllers/auth.controller.ts";

const authRouter = Router();

authRouter.post("/register", validateBody(registerSchema), register);

// authRouter.post("/login")

// authRouter.post("/refresh")

// authRouter.get("/me")

// authRouter.post("/logout")

// export default authRouter;
