import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import RichTextEditor from "../components/RichTextEditor";

const mockToggleBold = jest.fn().mockReturnValue({ run: jest.fn() });
const mockChain = jest.fn(() => ({
  focus: () => ({
    toggleBold: mockToggleBold,
    toggleItalic: jest.fn().mockReturnValue({ run: jest.fn() }),
    toggleHeading: jest.fn().mockReturnValue({ run: jest.fn() }),
    toggleBulletList: jest.fn().mockReturnValue({ run: jest.fn() }),
    toggleOrderedList: jest.fn().mockReturnValue({ run: jest.fn() }),
    toggleBlockquote: jest.fn().mockReturnValue({ run: jest.fn() }),
    toggleCodeBlock: jest.fn().mockReturnValue({ run: jest.fn() }),
    undo: jest.fn().mockReturnValue({ run: jest.fn() }),
    redo: jest.fn().mockReturnValue({ run: jest.fn() }),
  }),
}));

jest.mock("@tiptap/react", () => ({
  useEditor: jest.fn((config: { onUpdate?: (args: { editor: { getHTML: () => string } }) => void }) => ({
    chain: mockChain,
    isActive: jest.fn(() => false),
    can: jest.fn(() => ({ undo: () => true, redo: () => true })),
    getHTML: jest.fn(() => "<p>Updated</p>"),
    commands: { setContent: jest.fn() },
    setEditable: jest.fn(),
    triggerUpdate: () => {
      config.onUpdate?.({ editor: { getHTML: () => "<p>Updated</p>" } });
    },
  })),
  EditorContent: () => <div data-testid="tiptap-editor-content" />,
  useEditorState: jest.fn(() => ({
    isBold: false,
    isItalic: false,
    isHeading2: false,
    isBulletList: false,
    isOrderedList: false,
    isBlockquote: false,
    isCodeBlock: false,
    canUndo: true,
    canRedo: true,
  })),
}));

describe("RichTextEditor", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders toolbar buttons and invokes editor commands", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(<RichTextEditor value="<p>Initial</p>" onChange={onChange} />);

    expect(screen.getByTestId("tiptap-editor-content")).toBeInTheDocument();
    const boldBtn = screen.getByTitle("Bold");
    await user.click(boldBtn);

    expect(mockChain).toHaveBeenCalled();
    expect(mockToggleBold).toHaveBeenCalled();
  });
});
