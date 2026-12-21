import {
  apiRequest,
  clearSessionStorage,
  getStoredToken,
  navigation,
  setStoredToken,
} from "../services/apiClient";
import * as authService from "../services/authService";
import * as notesService from "../services/notesService";

describe("apiClient, authService, and notesService", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    window.localStorage.clear();
    jest.restoreAllMocks();
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  it("attaches Bearer token header when token is stored", async () => {
    setStoredToken("jwt-token-123");
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => "application/json" },
      json: async () => [{ id: "1", title: "Note", content: "", createdAt: "", updatedAt: "" }],
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const notes = await notesService.getNotes("hello");

    expect(notes).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("http://localhost:5000/api/notes?search=hello");
    const headers = init.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer jwt-token-123");
  });

  it("throws server error.message on non-2xx responses", async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      headers: { get: () => "application/json" },
      json: async () => ({ error: { message: "Invalid credentials" } }),
    }) as unknown as typeof fetch;

    await expect(authService.login("a@b.com", "password123")).rejects.toThrow(
      "Invalid credentials",
    );
  });

  it("clears session and redirects to /login on 401 from a protected call", async () => {
    const assignSpy = jest
      .spyOn(navigation, "assign")
      .mockImplementation(() => {});

    setStoredToken("expired-token");
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      headers: { get: () => "application/json" },
      json: async () => ({ error: { message: "Unauthorized" } }),
    }) as unknown as typeof fetch;

    await expect(apiRequest("/api/notes", { requiresAuth: true })).rejects.toThrow(
      "Unauthorized",
    );
    expect(getStoredToken()).toBeNull();
    expect(assignSpy).toHaveBeenCalledWith("/login");
    assignSpy.mockRestore();
  });

  it("handles network failure with a clear message", async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new TypeError("Failed to fetch")) as unknown as typeof fetch;
    clearSessionStorage();

    await expect(notesService.getNotes()).rejects.toThrow(
      "Unable to reach the server. Please check your connection and try again.",
    );
  });
});
