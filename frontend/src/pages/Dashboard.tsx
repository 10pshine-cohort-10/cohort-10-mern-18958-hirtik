import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import ConfirmDialog from "../components/ConfirmDialog";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";
import NoteCard from "../components/NoteCard";
import * as notesService from "../services/notesService";
import type { Note } from "../types";
import { extractPlainText } from "../utils/noteText";

export default function Dashboard() {
  const navigate = useNavigate();

  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [reloadCount, setReloadCount] = useState<number>(0);

  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string>("");

  useEffect(() => {
    let isMounted = true;

    async function fetchNotes(): Promise<void> {
      try {
        const data = await notesService.getNotes();
        if (isMounted) {
          setNotes(data);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Failed to load notes.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void fetchNotes();

    return () => {
      isMounted = false;
    };
  }, [reloadCount]);

  function handleRetry(): void {
    setIsLoading(true);
    setError("");
    setReloadCount((count) => count + 1);
  }

  const filteredNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return notes;
    }
    return notes.filter((note) => {
      const titleMatch = note.title.toLowerCase().includes(query);
      const contentMatch = extractPlainText(note.content).toLowerCase().includes(query);
      return titleMatch || contentMatch;
    });
  }, [notes, searchQuery]);

  async function handleConfirmDelete(): Promise<void> {
    if (!noteToDelete) {
      return;
    }
    setIsDeleting(true);
    setDeleteError("");
    try {
      await notesService.deleteNote(noteToDelete.id);
      setNotes((prev) => prev.filter((item) => item.id !== noteToDelete.id));
      setNoteToDelete(null);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete note.");
      setNoteToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Notes</h1>
          <p className="page-subtitle">
            {notes.length === 1 ? "1 note saved" : `${notes.length} notes saved`}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate("/notes/new")}
        >
          + New note
        </button>
      </div>

      <div className="dashboard-toolbar">
        <label htmlFor="notes-search" className="sr-only">
          Search notes
        </label>
        <input
          id="notes-search"
          type="search"
          className="form-input search-input"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search notes by title or content..."
          disabled={isLoading}
        />
      </div>

      <ErrorMessage message={deleteError} />

      {isLoading ? (
        <Loader label="Loading your notes..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={handleRetry} />
      ) : notes.length === 0 ? (
        <div className="empty-state">
          <h2 className="empty-state-title">No notes yet</h2>
          <p className="empty-state-text">
            Capture ideas, meeting summaries, or to-dos by creating your first note.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate("/notes/new")}
          >
            Create your first note
          </button>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="empty-state">
          <h2 className="empty-state-title">No matching notes</h2>
          <p className="empty-state-text">
            No notes matched &ldquo;{searchQuery.trim()}&rdquo;.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setSearchQuery("")}
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="notes-grid">
          {filteredNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onEdit={(id) => navigate(`/notes/${id}`)}
              onDelete={(target) => {
                setDeleteError("");
                setNoteToDelete(target);
              }}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(noteToDelete)}
        title="Delete note?"
        message={
          noteToDelete
            ? `Are you sure you want to delete "${noteToDelete.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isConfirming={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => {
          if (!isDeleting) {
            setNoteToDelete(null);
          }
        }}
      />
    </section>
  );
}
