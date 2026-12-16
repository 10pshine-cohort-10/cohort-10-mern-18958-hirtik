import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";
import RichTextEditor from "../components/RichTextEditor";
import * as notesService from "../services/notesService";

interface NoteEditorFormProps {
  noteId?: string;
}

function NoteEditorForm({ noteId }: NoteEditorFormProps) {
  const navigate = useNavigate();
  const isNew = !noteId;

  const [title, setTitle] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(!isNew);
  const [loadError, setLoadError] = useState<string>("");
  const [titleError, setTitleError] = useState<string>("");
  const [submitError, setSubmitError] = useState<string>("");
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    if (!noteId) {
      return;
    }

    let isMounted = true;
    const targetId = noteId;

    async function fetchNote(): Promise<void> {
      try {
        const note = await notesService.getNote(targetId);
        if (isMounted) {
          setTitle(note.title);
          setContent(note.content);
          setLoadError("");
        }
      } catch (err) {
        if (isMounted) {
          setLoadError(err instanceof Error ? err.message : "Note not found.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void fetchNote();

    return () => {
      isMounted = false;
    };
  }, [noteId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSubmitError("");

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError("Title is required.");
      return;
    }

    setIsSaving(true);
    try {
      if (isNew) {
        await notesService.createNote({ title: trimmedTitle, content });
      } else if (noteId) {
        await notesService.updateNote(noteId, { title: trimmedTitle, content });
      }
      navigate("/", { replace: true });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to save note.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <section className="page-container">
        <Loader label="Loading note..." />
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="page-container editor-page">
        <ErrorMessage message={loadError} />
        <div className="editor-not-found-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate("/", { replace: true })}
          >
            Back to dashboard
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="page-container editor-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{isNew ? "New Note" : "Edit Note"}</h1>
        </div>
      </div>

      <ErrorMessage message={submitError} />

      <form className="editor-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="note-title" className="form-label">
            Title
          </label>
          <input
            id="note-title"
            type="text"
            className={titleError ? "form-input form-input-error" : "form-input"}
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (titleError) {
                setTitleError("");
              }
            }}
            placeholder="Enter note title..."
            disabled={isSaving}
            aria-invalid={Boolean(titleError)}
            aria-describedby={titleError ? "note-title-error" : undefined}
          />
          {titleError ? (
            <p id="note-title-error" className="field-error">
              {titleError}
            </p>
          ) : null}
        </div>

        <div className="form-group">
          <span className="form-label">Content</span>
          <RichTextEditor value={content} onChange={setContent} disabled={isSaving} />
        </div>

        <div className="editor-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate("/")}
            disabled={isSaving}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save note"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default function NoteEditor() {
  const { id } = useParams<{ id?: string }>();
  return <NoteEditorForm key={id ?? "new"} noteId={id} />;
}
