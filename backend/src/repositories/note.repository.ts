import type { ResultSetHeader } from "mysql2/promise";
import { pool } from "../config/db";
import type { NoteRow } from "../types/note.types";

function escapeLikePattern(term: string): string {
  return term.replace(/[\\%_]/g, String.raw`\$&`);
}

/**
 * Lists notes belonging to a user, optionally filtered by a search query over title and content.
 */
export async function findNotesByUserId(userId: number, search?: string): Promise<NoteRow[]> {
  try {
    if (search !== undefined && search.length > 0) {
      const pattern = `%${escapeLikePattern(search)}%`;
      const [rows] = await pool.execute<NoteRow[]>(
        "SELECT id, user_id, title, content, created_at, updated_at FROM notes WHERE user_id = ? AND (title LIKE ? OR content LIKE ?) ORDER BY updated_at DESC, id DESC",
        [userId, pattern, pattern],
      );
      return rows;
    }

    const [rows] = await pool.execute<NoteRow[]>(
      "SELECT id, user_id, title, content, created_at, updated_at FROM notes WHERE user_id = ? ORDER BY updated_at DESC, id DESC",
      [userId],
    );
    return rows;
  } catch (err: unknown) {
    throw err;
  }
}

/**
 * Finds a single note by id scoped to the owning user.
 */
export async function findNoteByIdAndUserId(id: number, userId: number): Promise<NoteRow | null> {
  try {
    const [rows] = await pool.execute<NoteRow[]>(
      "SELECT id, user_id, title, content, created_at, updated_at FROM notes WHERE id = ? AND user_id = ? LIMIT 1",
      [id, userId],
    );
    return rows[0] ?? null;
  } catch (err: unknown) {
    throw err;
  }
}

/**
 * Creates a new note for the given user and returns the persisted row.
 */
export async function createNote(
  userId: number,
  title: string,
  content: string,
): Promise<NoteRow> {
  try {
    const [result] = await pool.execute<ResultSetHeader>(
      "INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)",
      [userId, title, content],
    );

    const created = await findNoteByIdAndUserId(result.insertId, userId);
    if (!created) {
      throw new Error("Failed to load newly created note");
    }
    return created;
  } catch (err: unknown) {
    throw err;
  }
}

/**
 * Updates a note owned by the user and returns the updated row, or null if not found.
 */
export async function updateNoteByIdAndUserId(
  id: number,
  userId: number,
  title: string,
  content: string,
): Promise<NoteRow | null> {
  try {
    const [result] = await pool.execute<ResultSetHeader>(
      "UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?",
      [title, content, id, userId],
    );

    if (result.affectedRows === 0) {
      return null;
    }

    return await findNoteByIdAndUserId(id, userId);
  } catch (err: unknown) {
    throw err;
  }
}

/**
 * Deletes a note owned by the user. Returns true if a row was deleted.
 */
export async function deleteNoteByIdAndUserId(id: number, userId: number): Promise<boolean> {
  try {
    const [result] = await pool.execute<ResultSetHeader>(
      "DELETE FROM notes WHERE id = ? AND user_id = ?",
      [id, userId],
    );
    return result.affectedRows > 0;
  } catch (err: unknown) {
    throw err;
  }
}
