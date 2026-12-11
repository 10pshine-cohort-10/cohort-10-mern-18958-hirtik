import type { Note } from "../types";
import { extractPlainText } from "../utils/noteText";

export interface NoteCardProps {
  note: Note;
  onEdit: (id: string) => void;
  onDelete: (note: Note) => void;
}

function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function NoteCard({ note, onEdit, onDelete }: NoteCardProps) {
  const plainText = extractPlainText(note.content);
  const preview =
    plainText.length > 140 ? `${plainText.slice(0, 140).trimEnd()}...` : plainText;
  const formattedDate = formatDate(note.updatedAt);

  return (
    <article className="note-card">
      <div
        className="note-card-body"
        role="button"
        tabIndex={0}
        onClick={() => onEdit(note.id)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onEdit(note.id);
          }
        }}
      >
        <h3 className="note-card-title">{note.title}</h3>
        <p className={preview ? "note-card-preview" : "note-card-preview note-card-empty"}>
          {preview || "No content"}
        </p>
      </div>

      <footer className="note-card-footer">
        <time className="note-card-date" dateTime={note.updatedAt}>
          Updated {formattedDate}
        </time>
        <div className="note-card-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onEdit(note.id)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger-ghost btn-sm"
            onClick={() => onDelete(note)}
          >
            Delete
          </button>
        </div>
      </footer>
    </article>
  );
}
