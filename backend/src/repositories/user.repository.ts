import type { ResultSetHeader } from "mysql2/promise";
import { pool } from "../config/db";
import { ConflictError } from "../errors/AppError";
import type { PublicUserRow, UserRow } from "../types/auth.types";

interface MysqlError extends Error {
  code?: string;
  errno?: number;
}

function isDuplicateEntryError(err: unknown): boolean {
  if (typeof err !== "object" || err === null) {
    return false;
  }
  const candidate = err as MysqlError;
  return candidate.code === "ER_DUP_ENTRY" || candidate.errno === 1062;
}

/**
 * Finds a user record (including password_hash) by email.
 */
export async function findUserByEmail(email: string): Promise<UserRow | null> {
  try {
    const [rows] = await pool.execute<UserRow[]>(
      "SELECT id, name, email, password_hash, created_at FROM users WHERE email = ? LIMIT 1",
      [email],
    );
    return rows[0] ?? null;
  } catch (err: unknown) {
    throw err;
  }
}

/**
 * Finds a public user record (excluding password_hash) by id.
 */
export async function findPublicUserById(id: number): Promise<PublicUserRow | null> {
  try {
    const [rows] = await pool.execute<PublicUserRow[]>(
      "SELECT id, name, email, created_at FROM users WHERE id = ? LIMIT 1",
      [id],
    );
    return rows[0] ?? null;
  } catch (err: unknown) {
    throw err;
  }
}

/**
 * Inserts a new user and returns the created public user row.
 */
export async function createUser(
  name: string,
  email: string,
  passwordHash: string,
): Promise<PublicUserRow> {
  try {
    const [result] = await pool.execute<ResultSetHeader>(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, passwordHash],
    );

    const created = await findPublicUserById(result.insertId);
    if (!created) {
      throw new Error("Failed to load newly created user");
    }
    return created;
  } catch (err: unknown) {
    if (isDuplicateEntryError(err)) {
      throw new ConflictError("Email already in use");
    }
    throw err;
  }
}
