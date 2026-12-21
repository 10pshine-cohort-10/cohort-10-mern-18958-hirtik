import { logger } from "../config/logger";
import { NotFoundError } from "../errors/AppError";
import * as noteRepository from "../repositories/note.repository";
import type { CreateNoteInput, NoteResponse, NoteRow, UpdateNoteInput } from "../types/note.types";

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : String(value);
}

function toNoteResponse(row: NoteRow): NoteResponse {
  return {
    id: row.id,
    title: row.title,
    content: row.content ?? "",
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

/**
 * Lists all notes owned by the authenticated user, with optional search filtering.
 */
export async function listNotes(userId: number, search?: string): Promise<NoteResponse[]> {
  try {
    const rows = await noteRepository.findNotesByUserId(userId, search);
    logger.info({ userId, count: rows.length }, "Listed notes");
    return rows.map(toNoteResponse);
  } catch (err: unknown) {
    throw err;
  }
}

/**
 * Retrieves a single note owned by the authenticated user.
 */
export async function getNoteById(noteId: number, userId: number): Promise<NoteResponse> {
  try {
    const row = await noteRepository.findNoteByIdAndUserId(noteId, userId);
    if (row === null) {
      throw new NotFoundError("Note not found");
    }
    logger.info({ userId, noteId: row.id }, "Retrieved note");
    return toNoteResponse(row);
  } catch (err: unknown) {
    throw err;
  }
}

/**
 * Creates a new note for the authenticated user.
 */
export async function createNote(userId: number, input: CreateNoteInput): Promise<NoteResponse> {
  try {
    const row = await noteRepository.createNote(userId, input.title, input.content);
    logger.info({ userId, noteId: row.id }, "Created note");
    return toNoteResponse(row);
  } catch (err: unknown) {
    throw err;
  }
}

/**
 * Updates an existing note owned by the authenticated user.
 */
export async function updateNote(
  noteId: number,
  userId: number,
  input: UpdateNoteInput,
): Promise<NoteResponse> {
  try {
    const row = await noteRepository.updateNoteByIdAndUserId(
      noteId,
      userId,
      input.title,
      input.content,
    );
    if (row === null) {
      throw new NotFoundError("Note not found");
    }
    logger.info({ userId, noteId: row.id }, "Updated note");
    return toNoteResponse(row);
  } catch (err: unknown) {
    throw err;
  }
}

/**
 * Deletes an existing note owned by the authenticated user.
 */
export async function deleteNote(noteId: number, userId: number): Promise<void> {
  try {
    const deleted = await noteRepository.deleteNoteByIdAndUserId(noteId, userId);
    if (!deleted) {
      throw new NotFoundError("Note not found");
    }
    logger.info({ userId, noteId }, "Deleted note");
  } catch (err: unknown) {
    throw err;
  }
}
