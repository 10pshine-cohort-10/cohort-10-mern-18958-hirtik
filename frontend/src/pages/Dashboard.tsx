import { AnimatePresence } from "motion/react";
import TiltCard from "../components/TiltCard";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import { Download, Plus, Search, Upload } from "lucide-react";
import ConfirmDialog from "../components/ConfirmDialog";
import ErrorMessage from "../components/ErrorMessage";
import NoteCard from "../components/NoteCard";
import { useToast } from "../context/ToastContext";
import * as notesService from "../services/notesService";
import type { Note, NoteInput } from "../types";
import "./Dashboard.css";

function isValidImportItem(item: unknown): item is NoteInput {
  if (!item || typeof item !== "object") {
    return false;
  }
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.title === "string" &&
    candidate.title.trim().length > 0 &&
    (candidate.content === undefined || typeof candidate.content === "string")
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [notes, setNotes] = useState<Note[]>([]);
  const [weekAgo] = useState<number>(() => Date.now() - 6048e5);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [isImporting, setIsImporting] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => {
      window.clearTimeout(timer);
    };
  }, [searchQuery]);

  const loadNotes = useCallback(async (search: string): Promise<void> => {
    setIsLoading(true);
    setError("");
    try {
      const data = await notesService.getNotes(search);
      setNotes(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load notes. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    async function fetchInitial(): Promise<void> {
      try {
        const data = await notesService.getNotes(debouncedSearch);
        if (isMounted) {
          setNotes(data);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          const message =
            err instanceof Error ? err.message : "Failed to load notes. Please try again.";
          setError(message);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }
    void fetchInitial();
    return () => {
      isMounted = false;
    };
  }, [debouncedSearch]);

  async function handleConfirmDelete(): Promise<void> {
    if (!noteToDelete || isDeleting) {
      return;
    }
    setIsDeleting(true);
    try {
      await notesService.deleteNote(noteToDelete.id);
      setNotes((prev) => prev.filter((item) => item.id !== noteToDelete.id));
      setNoteToDelete(null);
      showToast("Note deleted.", "success");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete note. Please try again.";
      showToast(message, "error");
    } finally {
      setIsDeleting(false);
    }
  }

  function handleExport(): void {
    try {
      const payload = JSON.stringify(notes, null, 2);
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const dateStr = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `notes-export-${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast(`Exported ${notes.length} note(s).`, "success");
    } catch {
      showToast("Failed to export notes.", "error");
    }
  }

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || isImporting) {
      return;
    }

    setIsImporting(true);
    try {
      const text = await file.text();
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        throw new Error("Invalid JSON file.");
      }

      if (!Array.isArray(parsed)) {
        throw new TypeError("Import file must contain a JSON array of notes.");
      }

      const validItems = parsed.filter(isValidImportItem);
      if (validItems.length === 0) {
        throw new Error("No valid notes found in the import file.");
      }

      // Notes are created one at a time so their order is kept.
      const createdCount = await validItems.reduce<Promise<number>>(async (previous, item) => {
        const count = await previous;
        try {
          await notesService.createNote({ title: item.title.trim(), content: item.content ?? "" });
          return count + 1;
        } catch {
          return count; // Continue importing the remaining notes.
        }
      }, Promise.resolve(0));

      await loadNotes(debouncedSearch);
      const skippedCount = parsed.length - createdCount;
      if (skippedCount > 0) {
        showToast(
          `Imported ${createdCount} of ${parsed.length} notes (${skippedCount} skipped).`,
          "warning",
        );
      } else {
        showToast(`Imported ${createdCount} note(s) successfully.`, "success");
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to import notes.";
      showToast(message, "error");
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <section className="dashboard" aria-labelledby="dashboard-heading">
      <div className="dashboard-header">
        <div>
          <h1 id="dashboard-heading" className="dashboard-title">
            Your Notes
          </h1>
          <p className="dashboard-subtitle">
            Capture ideas, drafts, and meeting notes in one calm workspace.
          </p>
        </div>

        <div className="dashboard-actions">
          <button
            type="button"
            className="dashboard-btn dashboard-btn-secondary"
            onClick={handleExport}
            disabled={isLoading || notes.length === 0}
          >
            <Download size={20} aria-hidden="true" />
            <span>Export</span>
          </button>

          <button
            type="button"
            className="dashboard-btn dashboard-btn-secondary"
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting}
          >
            <Upload size={20} aria-hidden="true" />
            <span>{isImporting ? "Importing..." : "Import"}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="Import notes JSON file"
            onChange={handleImportFile}
          />

          <button
            type="button"
            className="dashboard-btn dashboard-btn-primary"
            onClick={() => void navigate("/notes/new")}
          >
            <Plus size={20} aria-hidden="true" />
            <span>New note</span>
          </button>
        </div>
      </div>

      <div className="dashboard-search-bar">
        <label htmlFor="notes-search" className="sr-only">
          Search notes
        </label>
        <Search size={20} className="dashboard-search-icon" aria-hidden="true" />
        <input
          id="notes-search"
          type="search"
          className="dashboard-search-input"
          placeholder="Search notes by title or content..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
        />
      </div>

      {!isLoading && !error && (
        <div className="stats">
          <div className="stat"><b>{notes.length}</b>Notes shown</div>
          <div className="stat"><b>{notes.filter((n) => Date.parse(n.updatedAt) > weekAgo).length}</b>Updated this week</div>
          <div className="stat"><b>{notes.reduce((t, n) => t + n.content.replace(/<[^<>]*>/g, " ").split(/\s+/).filter(Boolean).length, 0)}</b>Words</div>
        </div>
      )}

      <ErrorMessage message={error} onRetry={() => void loadNotes(debouncedSearch)} />

      {isLoading && (
        <div className="notes-grid" aria-label="Loading notes" aria-busy="true">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="note-skeleton">
              <div className="note-skeleton-title" />
              <div className="note-skeleton-line" />
              <div className="note-skeleton-line" />
              <div className="note-skeleton-line note-skeleton-line--short" />
            </div>
          ))}
        </div>
      )}
      {!isLoading && notes.length === 0 && !error && (
        <div className="dashboard-empty">
          <svg
            className="dashboard-empty-svg"
            width="120"
            height="120"
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="22"
              y="18"
              width="76"
              height="84"
              rx="12"
              fill="var(--primary-soft)"
              stroke="var(--primary)"
              strokeWidth="2"
            />
            <line
              x1="36"
              y1="40"
              x2="74"
              y2="40"
              stroke="var(--primary)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <line
              x1="36"
              y1="56"
              x2="84"
              y2="56"
              stroke="var(--text-muted)"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.5"
            />
            <line
              x1="36"
              y1="70"
              x2="70"
              y2="70"
              stroke="var(--text-muted)"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.5"
            />
          </svg>
          <h2 className="dashboard-empty-title">
            {debouncedSearch.trim() ? "No matching notes" : "No notes yet"}
          </h2>
          <p className="dashboard-empty-text">
            {debouncedSearch.trim()
              ? "Try a different search term or clear the search box."
              : "Create your first note to start organizing your ideas."}
          </p>
          {!debouncedSearch.trim() ? (
            <button
              type="button"
              className="dashboard-btn dashboard-btn-primary"
              onClick={() => void navigate("/notes/new")}
            >
              <Plus size={20} aria-hidden="true" />
              <span>Create your first note</span>
            </button>
          ) : null}
        </div>
      )}
      {!isLoading && (notes.length > 0 || error) && (
        <div className="notes-grid">
          <AnimatePresence>{notes.map((note, index) => (
            <TiltCard key={note.id} index={index}>
            <NoteCard
              note={note}
              onEdit={(id) => void navigate(`/notes/${id}`)}
              onDelete={(target) => setNoteToDelete(target)}
            />
            </TiltCard>))}</AnimatePresence>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(noteToDelete)}
        title="Delete note"
        message={`Are you sure you want to delete "${noteToDelete?.title ?? ""}"? This action cannot be undone.`}
        confirmLabel="Delete"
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
