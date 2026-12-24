import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../../prisma/client.ts";
import type {
  RegisterBody,
  LoginBody,
  RefreshBody,
} from "../validators/auth.validator.ts";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not set. Add it to the .env file.");
}

const publicUserSelect = {
  id: true,
  username: true,
  email: true,
  name: true,
} as const;

const generateTokens = (userId: number) => {
  const accessToken = jwt.sign(
    { sub: String(userId), type: "access" },
    JWT_SECRET,
    { expiresIn: "15m", jwtid: randomUUID() },
  );

  const refreshToken = jwt.sign(
    { sub: String(userId), type: "refresh" },
    JWT_SECRET,
    { expiresIn: "7d", jwtid: randomUUID() },
  );

  return { accessToken, refreshToken };
};

export const register = async (req: Request, res: Response) => {
  const { username, email, password, name } = req.body as RegisterBody;

  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
    select: { id: true },
  });

  if (existingUser) {
    return res.status(409).json({ error: "Username or email already taken" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { username, email, password: hashedPassword, name },
    select: publicUserSelect,
  });

  const tokens = generateTokens(user.id);

  await prisma.refreshToken.create({
    data: { token: tokens.refreshToken, userId: user.id },
  });

  return res.status(201).json({ user, ...tokens });
};

export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body as LoginBody;

  const user = await prisma.user.findUnique({ where: { username } });
  const isPasswordValid = user
    ? await bcrypt.compare(password, user.password)
    : false;

  if (!user || !isPasswordValid) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const tokens = generateTokens(user.id);

  await prisma.$transaction([
    prisma.refreshToken.deleteMany({ where: { userId: user.id } }),
    prisma.refreshToken.create({
      data: { token: tokens.refreshToken, userId: user.id },
    }),
  ]);

  return res.status(200).json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
    },
    ...tokens,
  });
};

export const refresh = async (req: Request, res: Response) => {
  const { refreshToken } = req.body as RefreshBody;

  let userId: number;
  try {
    const payload = jwt.verify(refreshToken, JWT_SECRET);
    if (
      typeof payload === "string" ||
      payload.type !== "refresh" ||
      !payload.sub
    ) {
      return res.status(401).json({ error: "Invalid refresh token" });
    }
    userId = Number(payload.sub);
  } catch {
    return res.status(401).json({ error: "Invalid refresh token" });
  }

  const tokens = generateTokens(userId);

  const rotated = await prisma.$transaction(async (tx) => {
    const { count } = await tx.refreshToken.deleteMany({
      where: { token: refreshToken, userId },
    });

    if (count === 0) {
      return false;
    }

    await tx.refreshToken.create({
      data: { token: tokens.refreshToken, userId },
    });

    return true;
  });

  if (!rotated) {
    return res.status(401).json({ error: "Invalid refresh token" });
  }

  return res.status(200).json(tokens);
};

export const logout = async (req: Request, res: Response) => {
  await prisma.refreshToken.deleteMany({
    where: { userId: Number(req.user!.sub) },
  });

  return res.status(204).end();
};

export const getMe = async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: Number(req.user!.sub) },
    select: { ...publicUserSelect, createdAt: true },
  });

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  return res.json(user);
};
