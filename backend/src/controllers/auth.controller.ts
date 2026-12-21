import type { NextFunction, Request, Response } from "express";
import { logger } from "../config/logger";
import { UnauthorizedError, ValidationError } from "../errors/AppError";
import * as authService from "../services/auth.service";
import type { LoginInput, SignupInput } from "../types/auth.types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 255;
const MIN_PASSWORD_LENGTH = 8;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateSignupInput(body: unknown): SignupInput {
  if (!isPlainObject(body)) {
    throw new ValidationError("Request body must be a JSON object");
  }

  const rawName = body.name;
  if (typeof rawName !== "string" || rawName.trim().length === 0) {
    throw new ValidationError("Name is required");
  }
  const name = rawName.trim();
  if (name.length > MAX_NAME_LENGTH) {
    throw new ValidationError(`Name must be at most ${MAX_NAME_LENGTH} characters`);
  }

  const rawEmail = body.email;
  if (typeof rawEmail !== "string") {
    throw new ValidationError("Valid email is required");
  }
  const email = rawEmail.trim().toLowerCase();
  if (email.length === 0 || email.length > MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(email)) {
    throw new ValidationError("Valid email is required");
  }

  const rawPassword = body.password;
  if (typeof rawPassword !== "string" || rawPassword.length < MIN_PASSWORD_LENGTH) {
    throw new ValidationError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }

  return { name, email, password: rawPassword };
}

function validateLoginInput(body: unknown): LoginInput {
  if (!isPlainObject(body)) {
    throw new ValidationError("Request body must be a JSON object");
  }

  const rawEmail = body.email;
  if (typeof rawEmail !== "string") {
    throw new ValidationError("Valid email is required");
  }
  const email = rawEmail.trim().toLowerCase();
  if (email.length === 0 || email.length > MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(email)) {
    throw new ValidationError("Valid email is required");
  }

  const rawPassword = body.password;
  if (typeof rawPassword !== "string" || rawPassword.length === 0) {
    throw new ValidationError("Password is required");
  }

  return { email, password: rawPassword };
}

/**
 * POST /api/auth/signup
 */
export async function signup(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = validateSignupInput(req.body);
    const result = await authService.signup(input);
    res.status(201).json(result);
  } catch (err: unknown) {
    next(err);
  }
}

/**
 * POST /api/auth/login
 */
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = validateLoginInput(req.body);
    const result = await authService.login(input);
    res.status(200).json(result);
  } catch (err: unknown) {
    next(err);
  }
}

/**
 * POST /api/auth/logout
 */
export async function logout(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    logger.info("Stateless logout completed");
    res.status(200).json({ message: "Logged out successfully" });
  } catch (err: unknown) {
    next(err);
  }
}

/**
 * GET /api/auth/me
 */
export async function me(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      throw new UnauthorizedError("Authentication required");
    }
    const user = await authService.getMe(req.user.id);
    res.status(200).json({ user });
  } catch (err: unknown) {
    next(err);
  }
}
