import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { getJwtConfig } from "../config/env";
import { logger } from "../config/logger";
import { ConflictError, UnauthorizedError } from "../errors/AppError";
import * as userRepository from "../repositories/user.repository";
import type {
  AuthResult,
  AuthTokenPayload,
  LoginInput,
  PublicUser,
  PublicUserRow,
  SignupInput,
  UserRow,
} from "../types/auth.types";

const BCRYPT_SALT_ROUNDS = 10;

function toPublicUser(row: PublicUserRow | UserRow): PublicUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

function signAuthToken(userId: number, email: string): string {
  const { secret, expiresIn } = getJwtConfig();
  const payload: AuthTokenPayload = { userId, email };
  return jwt.sign(payload, secret, { expiresIn });
}

/**
 * Registers a new user account, hashes the password with bcrypt, and returns a JWT.
 */
export async function signup(input: SignupInput): Promise<AuthResult> {
  try {
    const existing = await userRepository.findUserByEmail(input.email);
    if (existing !== null) {
      throw new ConflictError("Email already in use");
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
    const createdUser = await userRepository.createUser(input.name, input.email, passwordHash);
    const token = signAuthToken(createdUser.id, createdUser.email);

    logger.info({ userId: createdUser.id }, "User registered");

    return {
      token,
      user: toPublicUser(createdUser),
    };
  } catch (err: unknown) {
    throw err;
  }
}

/**
 * Authenticates a user by email and password and returns a JWT.
 */
export async function login(input: LoginInput): Promise<AuthResult> {
  try {
    const user = await userRepository.findUserByEmail(input.email);
    if (user === null) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const passwordMatches = await bcrypt.compare(input.password, user.password_hash);
    if (!passwordMatches) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const token = signAuthToken(user.id, user.email);
    logger.info({ userId: user.id }, "User logged in");

    return {
      token,
      user: toPublicUser(user),
    };
  } catch (err: unknown) {
    throw err;
  }
}

/**
 * Loads the currently authenticated user profile by id.
 */
export async function getMe(userId: number): Promise<PublicUser> {
  try {
    const user = await userRepository.findPublicUserById(userId);
    if (user === null) {
      throw new UnauthorizedError("User not found");
    }

    logger.info({ userId: user.id }, "Fetched authenticated user");
    return toPublicUser(user);
  } catch (err: unknown) {
    throw err;
  }
}
