import type { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { getJwtConfig } from "../config/env";
import { UnauthorizedError } from "../errors/AppError";
import type { AuthTokenPayload } from "../types/auth.types";

function isValidTokenPayload(decoded: string | JwtPayload): decoded is JwtPayload & AuthTokenPayload {
  if (typeof decoded !== "object" || decoded === null) {
    return false;
  }
  const candidate = decoded as Partial<AuthTokenPayload>;
  return (
    typeof candidate.userId === "number" &&
    Number.isInteger(candidate.userId) &&
    candidate.userId > 0 &&
    typeof candidate.email === "string" &&
    candidate.email.length > 0
  );
}

/**
 * Verifies the Bearer JWT in the Authorization header and attaches `req.user`.
 */
export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
      throw new UnauthorizedError("Authentication required");
    }

    const token = authHeader.slice(7).trim();
    if (token.length === 0) {
      throw new UnauthorizedError("Authentication required");
    }

    const { secret } = getJwtConfig();
    let decoded: string | JwtPayload;
    try {
      decoded = jwt.verify(token, secret);
    } catch {
      throw new UnauthorizedError("Invalid or expired token");
    }

    if (!isValidTokenPayload(decoded)) {
      throw new UnauthorizedError("Invalid or expired token");
    }

    req.user = {
      id: decoded.userId,
      email: decoded.email,
    };
    next();
  } catch (err: unknown) {
    next(err);
  }
}
