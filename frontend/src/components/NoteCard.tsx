import { Trash2 } from "lucide-react";
import type { Note } from "../types";
import { extractPlainText } from "../utils/noteText";
import "./NoteCard.css";

export interface NoteCardProps {
  note: Note;
  onEdit: (id: string) => void;
  onDelete: (note: Note) => void;
}

function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const absSeconds = Math.abs(diffSeconds);

  if (absSeconds < 60) {
    return "Just now";
  }

  const rtf =
    typeof Intl !== "undefined" && typeof Intl.RelativeTimeFormat === "function"
      ? new Intl.RelativeTimeFormat(undefined, { numeric: "auto" })
      : null;

  const units: Array<{ unit: Intl.RelativeTimeFormatUnit; seconds: number }> = [
    { unit: "year", seconds: 31536000 },
    { unit: "month", seconds: 2592000 },
    { unit: "week", seconds: 604800 },
    { unit: "day", seconds: 86400 },
    { unit: "hour", seconds: 3600 },
    { unit: "minute", seconds: 60 },
  ];

  for (const { unit, seconds } of units) {
    if (absSeconds >= seconds) {
      const value = Math.round(diffSeconds / seconds);
      return rtf ? rtf.format(value, unit) : `${Math.abs(value)} ${unit}(s) ago`;
    }
  }

  return "Just now";
}

export default function NoteCard({ note, onEdit, onDelete }: NoteCardProps) {
  const plainText = extractPlainText(note.content);
  const relativeDate = formatRelativeDate(note.updatedAt);

  return (
    <article className="note-card">
      <div
        className="note-card-body"
        role="button"
        tabIndex={0}
        aria-label={`Open note ${note.title}`}
        onClick={() => onEdit(note.id)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onEdit(note.id);
          }
        }}
      >
        <h3 className="note-card-title">{note.title}</h3>
        <p className={plainText ? "note-card-preview" : "note-card-preview note-card-empty"}>
          {plainText || "No content"}
        </p>
      </div>

      <footer className="note-card-footer">
        <time className="note-card-date" dateTime={note.updatedAt} title={note.updatedAt}>
          {relativeDate}
        </time>
        <button
          type="button"
          className="note-card-delete-btn"
          onClick={() => onDelete(note)}
          aria-label={`Delete note ${note.title}`}
          title="Delete note"
        >
          <Trash2 size={20} aria-hidden="true" />
        </button>
      </footer>
    </article>
  );
}
