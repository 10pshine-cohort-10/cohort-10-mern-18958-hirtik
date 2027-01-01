import { useEffect } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

export interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  disabled?: boolean;
  error?: string;
}

interface ToolbarState {
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  isStrike: boolean;
  isH1: boolean;
  isH2: boolean;
  isH3: boolean;
  isBulletList: boolean;
  isOrderedList: boolean;
  canUndo: boolean;
  canRedo: boolean;
}

const DEFAULT_TOOLBAR_STATE: ToolbarState = {
  isBold: false,
  isItalic: false,
  isUnderline: false,
  isStrike: false,
  isH1: false,
  isH2: false,
  isH3: false,
  isBulletList: false,
  isOrderedList: false,
  canUndo: false,
  canRedo: false,
};

export default function RichTextEditor({
  value,
  onChange,
  disabled = false,
  error,
}: Readonly<RichTextEditorProps>) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
    ],
    content: value,
    editable: !disabled,
    onUpdate: ({ editor: currentEditor }) => {
      onChange(currentEditor.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) {
      return;
    }
    editor.setEditable(!disabled);
  }, [editor, disabled]);

  useEffect(() => {
    if (!editor) {
      return;
    }
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [editor, value]);

  const toolbarState =
    useEditorState({
      editor,
      selector: ({ editor: currentEditor }): ToolbarState => {
        if (!currentEditor) {
          return DEFAULT_TOOLBAR_STATE;
        }
        return {
          isBold: currentEditor.isActive("bold"),
          isItalic: currentEditor.isActive("italic"),
          isUnderline: currentEditor.isActive("underline"),
          isStrike: currentEditor.isActive("strike"),
          isH1: currentEditor.isActive("heading", { level: 1 }),
          isH2: currentEditor.isActive("heading", { level: 2 }),
          isH3: currentEditor.isActive("heading", { level: 3 }),
          isBulletList: currentEditor.isActive("bulletList"),
          isOrderedList: currentEditor.isActive("orderedList"),
          canUndo: currentEditor.can().chain().focus().undo().run(),
          canRedo: currentEditor.can().chain().focus().redo().run(),
        };
      },
    }) ?? DEFAULT_TOOLBAR_STATE;

  return (
    <div className={error ? "rte-wrapper rte-wrapper-error" : "rte-wrapper"}>
      <div className="rte-toolbar" role="toolbar" aria-label="Text formatting">
        <button
          type="button"
          className={toolbarState.isBold ? "rte-btn rte-btn-active" : "rte-btn"}
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={disabled || !editor}
          aria-pressed={toolbarState.isBold}
          title="Bold"
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          className={toolbarState.isItalic ? "rte-btn rte-btn-active" : "rte-btn"}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={disabled || !editor}
          aria-pressed={toolbarState.isItalic}
          title="Italic"
        >
          <em>I</em>
        </button>
        <button
          type="button"
          className={toolbarState.isUnderline ? "rte-btn rte-btn-active" : "rte-btn"}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          disabled={disabled || !editor}
          aria-pressed={toolbarState.isUnderline}
          title="Underline"
        >
          <span className="rte-underline-icon">U</span>
        </button>
        <button
          type="button"
          className={toolbarState.isStrike ? "rte-btn rte-btn-active" : "rte-btn"}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          disabled={disabled || !editor}
          aria-pressed={toolbarState.isStrike}
          title="Strikethrough"
        >
          <s>S</s>
        </button>

        <span className="rte-divider" aria-hidden="true" />

        <button
          type="button"
          className={toolbarState.isH1 ? "rte-btn rte-btn-active" : "rte-btn"}
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          disabled={disabled || !editor}
          aria-pressed={toolbarState.isH1}
          title="Heading 1"
        >
          H1
        </button>
        <button
          type="button"
          className={toolbarState.isH2 ? "rte-btn rte-btn-active" : "rte-btn"}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          disabled={disabled || !editor}
          aria-pressed={toolbarState.isH2}
          title="Heading 2"
        >
          H2
        </button>
        <button
          type="button"
          className={toolbarState.isH3 ? "rte-btn rte-btn-active" : "rte-btn"}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          disabled={disabled || !editor}
          aria-pressed={toolbarState.isH3}
          title="Heading 3"
        >
          H3
        </button>

        <span className="rte-divider" aria-hidden="true" />

        <button
          type="button"
          className={toolbarState.isBulletList ? "rte-btn rte-btn-active" : "rte-btn"}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          disabled={disabled || !editor}
          aria-pressed={toolbarState.isBulletList}
          title="Bullet list"
        >
          &bull; List
        </button>
        <button
          type="button"
          className={toolbarState.isOrderedList ? "rte-btn rte-btn-active" : "rte-btn"}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          disabled={disabled || !editor}
          aria-pressed={toolbarState.isOrderedList}
          title="Numbered list"
        >
          1. List
        </button>

        <span className="rte-divider" aria-hidden="true" />

        <button
          type="button"
          className="rte-btn"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={disabled || !editor || !toolbarState.canUndo}
          title="Undo"
        >
          Undo
        </button>
        <button
          type="button"
          className="rte-btn"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={disabled || !editor || !toolbarState.canRedo}
          title="Redo"
        >
          Redo
        </button>
      </div>

      <EditorContent editor={editor} className="rte-content" />
      {error ? <p className="field-error rte-error-text">{error}</p> : null}
    </div>
  );
}
