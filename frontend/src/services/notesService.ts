import type { Note, NoteInput } from "../types";
import { apiRequest } from "./apiClient";

export async function getNotes(search?: string): Promise<Note[]> {
  try {
    const trimmed = search?.trim() ?? "";
    const query = trimmed ? `?search=${encodeURIComponent(trimmed)}` : "";
    const data = await apiRequest<Note[] | { notes?: Note[] }>(`/api/notes${query}`, {
      method: "GET",
    });

    if (Array.isArray(data)) {
      return data;
    }
    if (data && Array.isArray(data.notes)) {
      return data.notes;
    }
    return [];
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to load notes.", { cause: error });
  }
}

export async function getNote(id: string): Promise<Note> {
  try {
    const data = await apiRequest<Note | { note?: Note }>(
      `/api/notes/${encodeURIComponent(id)}`,
      { method: "GET" },
    );

    if (data && "note" in data && data.note) {
      return data.note;
    }
    return data as Note;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to load note.", { cause: error });
  }
}

export async function createNote(input: NoteInput): Promise<Note> {
  try {
    const trimmedTitle = input.title.trim();
    if (!trimmedTitle) {
      throw new Error("Title is required.");
    }

    const data = await apiRequest<Note | { note?: Note }>("/api/notes", {
      method: "POST",
      body: {
        title: trimmedTitle,
        content: input.content,
      },
    });

    if (data && "note" in data && data.note) {
      return data.note;
    }
    return data as Note;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to create note.", { cause: error });
  }
}

export async function updateNote(id: string, input: NoteInput): Promise<Note> {
  try {
    const trimmedTitle = input.title.trim();
    if (!trimmedTitle) {
      throw new Error("Title is required.");
    }

    const data = await apiRequest<Note | { note?: Note }>(
      `/api/notes/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        body: {
          title: trimmedTitle,
          content: input.content,
        },
      },
    );

    if (data && "note" in data && data.note) {
      return data.note;
    }
    return data as Note;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to update note.", { cause: error });
  }
}

export async function deleteNote(id: string): Promise<void> {
  try {
    await apiRequest<void>(`/api/notes/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to delete note.", { cause: error });
  }
}
