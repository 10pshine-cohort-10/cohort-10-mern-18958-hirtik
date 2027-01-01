import { useEffect, useState, type SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Save } from "lucide-react";
import ConfirmDialog from "../components/ConfirmDialog";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";
import RichTextEditor from "../components/RichTextEditor";
import { useToast } from "../context/ToastContext";
import * as notesService from "../services/notesService";
import "./NoteEditor.css";

interface NoteEditorFormProps {
  noteId?: string;
}

function NoteEditorForm({ noteId }: Readonly<NoteEditorFormProps>) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isNew = !noteId;

  const [title, setTitle] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [initialTitle, setInitialTitle] = useState<string>("");
  const [initialContent, setInitialContent] = useState<string>("");

  const [isLoading, setIsLoading] = useState<boolean>(!isNew);
  const [loadError, setLoadError] = useState<string>("");
  const [titleError, setTitleError] = useState<string>("");
  const [submitError, setSubmitError] = useState<string>("");
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState<boolean>(false);

  const isDirty = title !== initialTitle || content !== initialContent;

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
          setInitialTitle(note.title);
          setInitialContent(note.content);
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

  useEffect(() => {
    if (!isDirty) {
      return;
    }
    function handleBeforeUnload(event: BeforeUnloadEvent): void {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isDirty]);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isSaving) {
      return;
    }
    setSubmitError("");
    setTitleError("");

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError("Title is required.");
      return;
    }

    setIsSaving(true);
    try {
      if (isNew) {
        await notesService.createNote({ title: trimmedTitle, content });
        showToast("Note created.", "success");
      } else {
        await notesService.updateNote(noteId, { title: trimmedTitle, content });
        showToast("Note saved.", "success");
      }
      setInitialTitle(trimmedTitle);
      setInitialContent(content);
      void navigate("/", { replace: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to save note. Please try again.";
      setSubmitError(message);
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel(): void {
    if (isDirty) {
      setShowLeaveConfirm(true);
      return;
    }
    void navigate("/");
  }

  if (isLoading) {
    return <Loader label="Loading note..." />;
  }

  if (loadError) {
    return (
      <div className="editor-page">
        <ErrorMessage message={loadError} />
        <button
          type="button"
          className="editor-btn editor-btn-secondary"
          onClick={() => void navigate("/")}
        >
          <ArrowLeft size={20} aria-hidden="true" />
          <span>Back to Dashboard</span>
        </button>
      </div>
    );
  }

  let statusText = isDirty ? "Unsaved changes" : "Saved";
  if (isSaving) {
    statusText = "Saving...";
  }

  return (
    <form className="editor-page" onSubmit={handleSubmit} noValidate>
      <div className="editor-sticky-bar">
        <div className="editor-status" role="status" aria-live="polite">
          <span
            className={
              isDirty
                ? "editor-status-dot editor-status-dot--dirty"
                : "editor-status-dot editor-status-dot--saved"
            }
            aria-hidden="true"
          />
          <span>
            {statusText}
          </span>
          {!isSaving && !isDirty ? <Check size={16} aria-hidden="true" /> : null}
        </div>

        <div className="editor-bar-actions">
          <button
            type="button"
            className="editor-btn editor-btn-secondary"
            onClick={handleCancel}
            disabled={isSaving}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="editor-btn editor-btn-primary"
            disabled={isSaving}
          >
            <Save size={20} aria-hidden="true" />
            <span>{isSaving ? "Saving..." : "Save note"}</span>
          </button>
        </div>
      </div>

      <ErrorMessage message={submitError} />

      <div className="editor-surface">
        <div className="editor-title-wrap">
          <label htmlFor="note-title" className="sr-only">
            Note title
          </label>
          <input
            id="note-title"
            type="text"
            className={
              titleError ? "editor-title-input editor-title-input--error" : "editor-title-input"
            }
            placeholder="Untitled note..."
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (titleError) {
                setTitleError("");
              }
            }}
            aria-invalid={Boolean(titleError)}
            aria-describedby={titleError ? "note-title-error" : undefined}
            disabled={isSaving}
          />
          {titleError ? (
            <span id="note-title-error" className="editor-field-error" aria-live="polite">
              {titleError}
            </span>
          ) : null}
        </div>

        <RichTextEditor value={content} onChange={setContent} disabled={isSaving} />
      </div>

      <ConfirmDialog
        isOpen={showLeaveConfirm}
        title="Discard unsaved changes?"
        message="You have unsaved changes. Are you sure you want to leave without saving?"
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        onConfirm={() => {
          setShowLeaveConfirm(false);
          void navigate("/");
        }}
        onCancel={() => setShowLeaveConfirm(false)}
      />
    </form>
  );
}

export default function NoteEditor() {
  const { id } = useParams<{ id: string }>();
  return <NoteEditorForm key={id ?? "new"} noteId={id} />;
}
