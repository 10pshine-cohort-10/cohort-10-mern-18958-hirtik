import type { SignOptions } from "jsonwebtoken";

export interface JwtConfig {
  secret: string;
  expiresIn: NonNullable<SignOptions["expiresIn"]>;
}

/**
 * Reads and validates JWT configuration from environment variables.
 * Throws immediately if JWT_SECRET is missing or blank.
 */
export function getJwtConfig(): JwtConfig {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    throw new Error("Missing required environment variable: JWT_SECRET");
  }

  const rawExpiresIn = process.env.JWT_EXPIRES_IN?.trim();
  const expiresIn = (
    rawExpiresIn && rawExpiresIn.length > 0 ? rawExpiresIn : "1d"
  ) as NonNullable<SignOptions["expiresIn"]>;

  return { secret, expiresIn };
}
