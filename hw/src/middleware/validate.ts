import { z } from "zod";
import type { Request, Response, NextFunction } from "express";

function formatValidationErrors(error: z.ZodError) {
  const { fieldErrors, formErrors } = z.flattenError(error);
  return Object.keys(fieldErrors).length > 0 ? fieldErrors : formErrors;
}

export const validateBody = (schema: z.ZodType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: formatValidationErrors(result.error),
      });
    }
    req.body = result.data;
    next();
  };
};

export const validateParams = (schema: z.ZodType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      return res.status(400).json({
        error: "Invalid parameters",
        details: formatValidationErrors(result.error),
      });
    }
    res.locals.params = result.data;
    next();
  };
};

export const validateQuery = (schema: z.ZodType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      return res.status(400).json({
        error: "Invalid query parameters",
        details: formatValidationErrors(result.error),
      });
    }
    res.locals.query = result.data;
    next();
  };
};
