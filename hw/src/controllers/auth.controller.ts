import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../../prisma/client.ts";
import { RegisterBody } from "../validators/auth.validator.ts";

const generateTokens = (userId: number) => {
  const accessToken = jwt.sign(
    { sub: String(userId) },
    process.env.JWT_SECRET as string,
    { expiresIn: "15m" },
  );
  const refreshToken = jwt.sign(
    { sub: String(userId) },
    process.env.JWT_SECRET as string,
    { expiresIn: "7d" },
  );
  return { accessToken, refreshToken };
};

export const register = async (req: Request, res: Response) => {
  const { username, email, password, name } = req.body as RegisterBody;

  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
  });
  if (existingUser) {
    return res.status(409).json({ error: "Username or email already taken" });
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      username,
      email,
      password: hashedPassword,
      name,
    },
  });
  const { accessToken, refreshToken } = generateTokens(user.id);
  return res.status(201).json({ accessToken, refreshToken });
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
