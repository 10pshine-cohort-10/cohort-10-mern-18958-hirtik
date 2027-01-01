import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Loader from "../components/Loader";
import NoteCard from "../components/NoteCard";
import { ToastProvider } from "../context/ToastContext";
import Dashboard from "../pages/Dashboard";
import * as notesService from "../services/notesService";
import { extractPlainText } from "../utils/noteText";

jest.mock("../services/notesService");
const service = notesService as jest.Mocked<typeof notesService>;
const note = { id: "n1", title: "Plan", content: "", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };

async function importFile(text: string) {
  service.getNotes.mockResolvedValue([]);
  const { container } = render(
    <ToastProvider>
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    </ToastProvider>,
  );
  await screen.findByText("No notes yet");
  const file = new File([text], "notes.json");
  Object.defineProperty(file, "text", { value: () => Promise.resolve(text) });
  fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [file] } });
}

beforeEach(() => jest.resetAllMocks());

test("import creates valid notes and reports failures", async () => {
  service.createNote.mockResolvedValueOnce(note).mockRejectedValueOnce(new Error("no"));
  await importFile(JSON.stringify([{ title: "One" }, { title: "Two", content: "x" }]));
  expect(await screen.findByText("Imported 1 of 2 notes (1 skipped).")).toBeInTheDocument();
});

test("import reports complete success", async () => {
  service.createNote.mockResolvedValue(note);
  await importFile(JSON.stringify([{ title: "One" }]));
  expect(await screen.findByText("Imported 1 note(s) successfully.")).toBeInTheDocument();
});

test.each([
  ["nope", "Invalid JSON file."],
  ["{}", "Import file must contain a JSON array of notes."],
  ["[]", "No valid notes found in the import file."],
])("import rejects %s", async (text, message) => {
  await importFile(text);
  expect(await screen.findByText(message)).toBeInTheDocument();
});

test("note card opens and deletes, loader and text helper work", () => {
  const onEdit = jest.fn();
  const onDelete = jest.fn();
  render(
    <>
      <NoteCard note={note} onEdit={onEdit} onDelete={onDelete} />
      <Loader />
      <Loader fullScreen label="Wait" />
    </>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Open note Plan" }));
  fireEvent.click(screen.getByRole("button", { name: /delete/i }));
  expect(onEdit).toHaveBeenCalledWith("n1");
  expect(onDelete).toHaveBeenCalled();
  expect(extractPlainText("<p>Hello</p>")).toBe("Hello");
});
