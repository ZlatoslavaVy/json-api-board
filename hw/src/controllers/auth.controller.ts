import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../../prisma/client.ts";
import type { RegisterBody, LoginBody } from "../validators/auth.validator.ts";

const generateTokens = (userId: number) => {
  const accessToken = jwt.sign(
    { sub: String(userId) },
    process.env.JWT_SECRET as string,
    { expiresIn: "15m" },
  );
  const refreshToken = jwt.sign(
    { sub: String(userId) },
    process.env.JWT_SECRET as string,
    { expiresIn: "7d", jwtid: crypto.randomUUID() },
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
  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id },
  });
  return res.status(201).json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
    },
    accessToken,
    refreshToken,
  });
};

export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body as LoginBody;

  const user = await prisma.user.findUnique({
    where: { username },
  });

  const isPasswordValid = user
    ? await bcrypt.compare(password, user.password)
    : false;

  if (!user || !isPasswordValid) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const { accessToken, refreshToken } = generateTokens(user.id);

  await prisma.refreshToken.deleteMany({
    where: { userId: user.id },
  });

  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id },
  });

  res.status(200).json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
    },
    accessToken,
    refreshToken,
  });
};

export const refresh = async (req: Request, res: Response) => {
  const { refreshToken } = req.body;

  try {
    jwt.verify(refreshToken, process.env.JWT_SECRET as string);
  } catch {
    return res.status(401).json({ error: "Invalid refresh token" });
  }

  const storedToken = await prisma.refreshToken.findUnique({
    where: { token: refreshToken },
  });
  if (!storedToken) {
    return res.status(401).json({ error: "Invalid refresh token" });
  }

  const tokens = generateTokens(storedToken.userId);

  await prisma.refreshToken.delete({
    where: { token: refreshToken },
  });
  await prisma.refreshToken.create({
    data: { token: tokens.refreshToken, userId: storedToken.userId },
  });

  return res.status(200).json({
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  });
};

export const logout = async (req: Request, res: Response) => {
  await prisma.refreshToken.deleteMany({
    where: { userId: Number(req.user?.sub) },
  });
  return res.status(204).end();
};

export const getMe = async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: Number(req.user?.sub) },
    select: {
      id: true,
      username: true,
      email: true,
      name: true,
      createdAt: true,
    },
  });
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  return res.json(user);
};
