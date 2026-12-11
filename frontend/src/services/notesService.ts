import type { Note, NoteInput, User } from "../types";
import { CURRENT_USER_KEY } from "./authService";

interface StoredNote extends Note {
  userId: string;
}

const NOTES_KEY = "mern_notes_notes";
const MOCK_DELAY_MS = 150;

function delay(ms: number = MOCK_DELAY_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function readNotesStorage(): StoredNote[] {
  try {
    const raw = window.localStorage.getItem(NOTES_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredNote[]) : [];
  } catch {
    return [];
  }
}

function writeNotesStorage(notes: StoredNote[]): void {
  try {
    window.localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch {
    throw new Error("Unable to save notes to browser storage.");
  }
}

function requireCurrentUser(): User {
  try {
    const raw = window.localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) {
      throw new Error("You must be signed in to manage notes.");
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof (parsed as Record<string, unknown>).id !== "string"
    ) {
      throw new Error("Your session is invalid. Please sign in again.");
    }
    return parsed as User;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("You must be signed in to manage notes.", { cause: error });
  }
}

function toPublicNote(note: StoredNote): Note {
  return {
    id: note.id,
    title: note.title,
    content: note.content,
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
  };
}

export async function getNotes(): Promise<Note[]> {
  try {
    await delay();
    const user = requireCurrentUser();
    const allNotes = readNotesStorage();
    return allNotes
      .filter((note) => note.userId === user.id)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .map(toPublicNote);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to load notes.", { cause: error });
  }
}

export async function getNote(id: string): Promise<Note> {
  try {
    await delay();
    const user = requireCurrentUser();
    const allNotes = readNotesStorage();
    const found = allNotes.find((note) => note.id === id && note.userId === user.id);
    if (!found) {
      throw new Error("Note not found.");
    }
    return toPublicNote(found);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to load note.", { cause: error });
  }
}

export async function createNote(input: NoteInput): Promise<Note> {
  try {
    await delay();
    const user = requireCurrentUser();
    const trimmedTitle = input.title.trim();
    if (!trimmedTitle) {
      throw new Error("Title is required.");
    }

    const now = new Date().toISOString();
    const newNote: StoredNote = {
      id: generateId(),
      userId: user.id,
      title: trimmedTitle,
      content: input.content,
      createdAt: now,
      updatedAt: now,
    };

    const allNotes = readNotesStorage();
    allNotes.unshift(newNote);
    writeNotesStorage(allNotes);

    return toPublicNote(newNote);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to create note.", { cause: error });
  }
}

export async function updateNote(id: string, input: NoteInput): Promise<Note> {
  try {
    await delay();
    const user = requireCurrentUser();
    const trimmedTitle = input.title.trim();
    if (!trimmedTitle) {
      throw new Error("Title is required.");
    }

    const allNotes = readNotesStorage();
    const index = allNotes.findIndex((note) => note.id === id && note.userId === user.id);
    if (index === -1) {
      throw new Error("Note not found.");
    }

    const existing = allNotes[index];
    const updated: StoredNote = {
      ...existing,
      title: trimmedTitle,
      content: input.content,
      updatedAt: new Date().toISOString(),
    };

    allNotes[index] = updated;
    writeNotesStorage(allNotes);

    return toPublicNote(updated);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to update note.", { cause: error });
  }
}

export async function deleteNote(id: string): Promise<void> {
  try {
    await delay();
    const user = requireCurrentUser();
    const allNotes = readNotesStorage();
    const exists = allNotes.some((note) => note.id === id && note.userId === user.id);
    if (!exists) {
      throw new Error("Note not found.");
    }

    const remaining = allNotes.filter((note) => !(note.id === id && note.userId === user.id));
    writeNotesStorage(remaining);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to delete note.", { cause: error });
  }
}
