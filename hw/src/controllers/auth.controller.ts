import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../../prisma/client.ts";

export const register = async (req: Request, res: Response) => {
  res.status(501).json({ message: "Not implemented" });
};

export const login = async (req: Request, res: Response) => {
  res.status(501).json({ message: "Not implemented" });
};

export const refresh = async (req: Request, res: Response) => {
  res.status(501).json({ message: "Not implemented" });
};

export const logout = async (req: Request, res: Response) => {
  res.status(501).json({ message: "Not implemented" });
};

export const getMe = async (req: Request, res: Response) => {
  res.status(501).json({ message: "Not implemented" });
};
