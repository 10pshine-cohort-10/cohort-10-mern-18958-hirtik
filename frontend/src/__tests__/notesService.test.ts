import * as apiClient from "../services/apiClient";
import * as notesService from "../services/notesService";
import type { Note } from "../types";

jest.mock("../services/apiClient", () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = apiClient.apiRequest as jest.MockedFunction<
  typeof apiClient.apiRequest
>;

const sampleNote: Note = {
  id: "n1",
  title: "Test Note",
  content: "<p>Body</p>",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("notesService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("getNotes fetches without and with search query", async () => {
    mockedApiRequest.mockResolvedValueOnce([sampleNote]);
    expect(await notesService.getNotes()).toEqual([sampleNote]);
    expect(mockedApiRequest).toHaveBeenCalledWith("/api/notes", { method: "GET" });

    mockedApiRequest.mockResolvedValueOnce({ notes: [sampleNote] });
    expect(await notesService.getNotes("  roadmap ")).toEqual([sampleNote]);
    expect(mockedApiRequest).toHaveBeenCalledWith("/api/notes?search=roadmap", {
      method: "GET",
    });
  });

  it("getNote fetches a single note and handles errors", async () => {
    mockedApiRequest.mockResolvedValueOnce({ note: sampleNote });
    expect(await notesService.getNote("n1")).toEqual(sampleNote);

    mockedApiRequest.mockRejectedValueOnce(new Error("Not found"));
    await expect(notesService.getNote("missing")).rejects.toThrow("Not found");
  });

  it("createNote validates title and posts note", async () => {
    await expect(notesService.createNote({ title: "   ", content: "" })).rejects.toThrow(
      "Title is required.",
    );

    mockedApiRequest.mockResolvedValueOnce(sampleNote);
    const created = await notesService.createNote({ title: " Test Note ", content: "<p>Body</p>" });
    expect(created).toEqual(sampleNote);
    expect(mockedApiRequest).toHaveBeenCalledWith("/api/notes", {
      method: "POST",
      body: { title: "Test Note", content: "<p>Body</p>" },
    });
  });

  it("updateNote validates title and puts note", async () => {
    await expect(
      notesService.updateNote("n1", { title: "", content: "" }),
    ).rejects.toThrow("Title is required.");

    mockedApiRequest.mockResolvedValueOnce(sampleNote);
    const updated = await notesService.updateNote("n1", {
      title: "Test Note",
      content: "<p>Body</p>",
    });
    expect(updated).toEqual(sampleNote);
  });

  it("deleteNote calls DELETE and propagates errors", async () => {
    mockedApiRequest.mockResolvedValueOnce(undefined);
    await notesService.deleteNote("n1");
    expect(mockedApiRequest).toHaveBeenCalledWith("/api/notes/n1", {
      method: "DELETE",
    });

    mockedApiRequest.mockRejectedValueOnce(new Error("Delete failed"));
    await expect(notesService.deleteNote("n1")).rejects.toThrow("Delete failed");
  });
});
