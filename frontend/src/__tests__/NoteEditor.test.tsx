import "@testing-library/jest-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ToastProvider } from "../context/ToastContext";
import NoteEditor from "../pages/NoteEditor";
import * as notesService from "../services/notesService";

jest.mock("../services/notesService");
jest.mock("../components/RichTextEditor", () => ({
  __esModule: true,
  default: ({
    value,
    onChange,
  }: {
    value: string;
    onChange: (val: string) => void;
  }) => (
    <textarea
      aria-label="Note content"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  ),
}));

const mockedNotesService = notesService as jest.Mocked<typeof notesService>;

describe("NoteEditor", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("validates title, saves note, and navigates on cancel", async () => {
    const user = userEvent.setup();
    mockedNotesService.createNote.mockResolvedValueOnce({
      id: "n1",
      title: "My New Note",
      content: "Hello",
      createdAt: "",
      updatedAt: "",
    });

    render(
      <ToastProvider>
        <MemoryRouter initialEntries={["/notes/new"]}>
          <Routes>
            <Route path="/" element={<div>Dashboard Page</div>} />
            <Route path="/notes/new" element={<NoteEditor />} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>,
    );

    await user.click(screen.getByRole("button", { name: /save note/i }));
    expect(screen.getByText("Title is required.")).toBeInTheDocument();
    expect(mockedNotesService.createNote).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/note title/i), "My New Note");
    await user.click(screen.getByRole("button", { name: /save note/i }));

    await waitFor(() => {
      expect(mockedNotesService.createNote).toHaveBeenCalledWith({
        title: "My New Note",
        content: "",
      });
    });
    expect(await screen.findByText("Dashboard Page")).toBeInTheDocument();
  });

  it("navigates back to dashboard when cancel is clicked on clean form", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <MemoryRouter initialEntries={["/notes/new"]}>
          <Routes>
            <Route path="/" element={<div>Dashboard Page</div>} />
            <Route path="/notes/new" element={<NoteEditor />} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>,
    );

    await user.click(screen.getByRole("button", { name: /cancel/i }));
    expect(screen.getByText("Dashboard Page")).toBeInTheDocument();
  });
});
