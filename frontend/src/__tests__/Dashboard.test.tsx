import "@testing-library/jest-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { ToastProvider } from "../context/ToastContext";
import Dashboard from "../pages/Dashboard";
import * as notesService from "../services/notesService";
import type { Note } from "../types";

jest.mock("../services/notesService");

const mockedNotesService = notesService as jest.Mocked<typeof notesService>;

const sampleNotes: Note[] = [
  {
    id: "n1",
    title: "Meeting Notes",
    content: "<p>Discuss Q3 roadmap</p>",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

describe("Dashboard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders empty state when there are no notes", async () => {
    mockedNotesService.getNotes.mockResolvedValueOnce([]);

    render(
      <ToastProvider>
        <MemoryRouter>
          <Dashboard />
        </MemoryRouter>
      </ToastProvider>,
    );

    expect(await screen.findByText("No notes yet")).toBeInTheDocument();
  });

  it("lists notes, deletes with confirm, and exports JSON", async () => {
    const user = userEvent.setup();
    mockedNotesService.getNotes.mockResolvedValue(sampleNotes);
    mockedNotesService.deleteNote.mockResolvedValueOnce();

    const createObjectUrlMock = jest.fn(() => "blob:mock-url");
    const revokeObjectUrlMock = jest.fn();
    Object.defineProperty(URL, "createObjectURL", {
      value: createObjectUrlMock,
      writable: true,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      value: revokeObjectUrlMock,
      writable: true,
    });
    const anchorClickSpy = jest
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    render(
      <ToastProvider>
        <MemoryRouter>
          <Dashboard />
        </MemoryRouter>
      </ToastProvider>,
    );

    expect(await screen.findByText("Meeting Notes")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /export/i }));
    expect(createObjectUrlMock).toHaveBeenCalledTimes(1);
    expect(anchorClickSpy).toHaveBeenCalledTimes(1);
    anchorClickSpy.mockRestore();

    await user.click(screen.getByRole("button", { name: /delete note meeting notes/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^delete$/i }));
    await waitFor(() => {
      expect(mockedNotesService.deleteNote).toHaveBeenCalledWith("n1");
    });
  });

  it("calls getNotes with debounced search query", async () => {
    const user = userEvent.setup();
    mockedNotesService.getNotes.mockResolvedValue(sampleNotes);

    render(
      <ToastProvider>
        <MemoryRouter>
          <Dashboard />
        </MemoryRouter>
      </ToastProvider>,
    );

    await screen.findByText("Meeting Notes");

    const searchInput = screen.getByLabelText(/search notes/i);
    await user.type(searchInput, "roadmap");

    await waitFor(
      () => {
        expect(mockedNotesService.getNotes).toHaveBeenCalledWith("roadmap");
      },
      { timeout: 1000 },
    );
  });
});
