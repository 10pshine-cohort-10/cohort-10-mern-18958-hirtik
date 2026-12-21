import type { NextFunction, Request, Response } from "express";
import { UnauthorizedError, ValidationError } from "../errors/AppError";
import * as noteService from "../services/note.service";
import type { CreateNoteInput, UpdateNoteInput } from "../types/note.types";

const MAX_TITLE_LENGTH = 255;

function getAuthenticatedUserId(req: Request): number {
  if (!req.user) {
    throw new UnauthorizedError("Authentication required");
  }
  return req.user.id;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parsePositiveIntId(rawId: unknown): number {
  if (typeof rawId !== "string" || !/^\d+$/.test(rawId)) {
    throw new ValidationError("Note id must be a positive integer");
  }
  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new ValidationError("Note id must be a positive integer");
  }
  return parsed;
}

function validateNotePayload(body: unknown): CreateNoteInput | UpdateNoteInput {
  if (!isPlainObject(body)) {
    throw new ValidationError("Request body must be a JSON object");
  }

  const rawTitle = body.title;
  if (typeof rawTitle !== "string" || rawTitle.trim().length === 0) {
    throw new ValidationError("Title is required");
  }
  const title = rawTitle.trim();
  if (title.length > MAX_TITLE_LENGTH) {
    throw new ValidationError(`Title must be at most ${MAX_TITLE_LENGTH} characters`);
  }

  const rawContent = body.content;
  if (rawContent !== undefined && typeof rawContent !== "string") {
    throw new ValidationError("Content must be a string");
  }
  const content = rawContent ?? "";

  return { title, content };
}

function parseSearchQuery(rawSearch: unknown): string | undefined {
  if (rawSearch === undefined) {
    return undefined;
  }
  if (typeof rawSearch !== "string") {
    throw new ValidationError("Search query must be a string");
  }
  const trimmed = rawSearch.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * GET /api/notes
 */
export async function listNotes(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = getAuthenticatedUserId(req);
    const search = parseSearchQuery(req.query.search);
    const notes = await noteService.listNotes(userId, search);
    res.status(200).json(notes);
  } catch (err: unknown) {
    next(err);
  }
}

/**
 * GET /api/notes/:id
 */
export async function getNoteById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = getAuthenticatedUserId(req);
    const noteId = parsePositiveIntId(req.params.id);
    const note = await noteService.getNoteById(noteId, userId);
    res.status(200).json(note);
  } catch (err: unknown) {
    next(err);
  }
}

/**
 * POST /api/notes
 */
export async function createNote(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = getAuthenticatedUserId(req);
    const input = validateNotePayload(req.body);
    const note = await noteService.createNote(userId, input);
    res.status(201).json(note);
  } catch (err: unknown) {
    next(err);
  }
}

/**
 * PUT /api/notes/:id
 */
export async function updateNote(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = getAuthenticatedUserId(req);
    const noteId = parsePositiveIntId(req.params.id);
    const input = validateNotePayload(req.body);
    const note = await noteService.updateNote(noteId, userId, input);
    res.status(200).json(note);
  } catch (err: unknown) {
    next(err);
  }
}

/**
 * DELETE /api/notes/:id
 */
export async function deleteNote(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = getAuthenticatedUserId(req);
    const noteId = parsePositiveIntId(req.params.id);
    await noteService.deleteNote(noteId, userId);
    res.status(204).send();
  } catch (err: unknown) {
    next(err);
  }
}
