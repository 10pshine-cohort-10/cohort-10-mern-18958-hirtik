import * as apiClient from "../services/apiClient";
import * as authService from "../services/authService";

jest.mock("../services/apiClient", () => {
  const actual = jest.requireActual<typeof import("../services/apiClient")>(
    "../services/apiClient",
  );
  return {
    ...actual,
    apiRequest: jest.fn(),
  };
});

const mockedApiRequest = apiClient.apiRequest as jest.MockedFunction<
  typeof apiClient.apiRequest
>;

describe("authService", () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.clearAllMocks();
  });

  it("signup stores token and user and returns public user", async () => {
    mockedApiRequest.mockResolvedValueOnce({
      token: "tok-signup",
      user: { id: "u1", name: "Jane", email: "jane@example.com" },
    });

    const user = await authService.signup(" Jane ", "JANE@example.com", "password123");

    expect(user).toEqual({ id: "u1", name: "Jane", email: "jane@example.com" });
    expect(apiClient.getStoredToken()).toBe("tok-signup");
    expect(window.localStorage.getItem(authService.CURRENT_USER_KEY)).toContain("jane@example.com");
  });

  it("login stores token and user and propagates server errors", async () => {
    mockedApiRequest.mockResolvedValueOnce({
      token: "tok-login",
      user: { id: "u2", name: "Bob", email: "bob@example.com" },
    });

    const user = await authService.login("bob@example.com", "password123");
    expect(user.id).toBe("u2");
    expect(apiClient.getStoredToken()).toBe("tok-login");

    mockedApiRequest.mockRejectedValueOnce(new Error("Invalid credentials"));
    await expect(authService.login("bob@example.com", "wrong")).rejects.toThrow(
      "Invalid credentials",
    );
  });

  it("logout calls API when token exists and clears session", async () => {
    apiClient.setStoredToken("tok-1");
    mockedApiRequest.mockResolvedValueOnce(undefined);

    await authService.logout();

    expect(mockedApiRequest).toHaveBeenCalledWith("/api/auth/logout", {
      method: "POST",
      requiresAuth: true,
    });
    expect(apiClient.getStoredToken()).toBeNull();
  });

  it("getCurrentUser returns null when no token, fetches user when token exists, and clears on error", async () => {
    expect(await authService.getCurrentUser()).toBeNull();
    expect(mockedApiRequest).not.toHaveBeenCalled();

    apiClient.setStoredToken("tok-me");
    mockedApiRequest.mockResolvedValueOnce({
      user: { id: "u3", name: "Alice", email: "alice@example.com" },
    });
    const me = await authService.getCurrentUser();
    expect(me?.email).toBe("alice@example.com");

    mockedApiRequest.mockRejectedValueOnce(new Error("Expired"));
    expect(await authService.getCurrentUser()).toBeNull();
    expect(apiClient.getStoredToken()).toBeNull();
  });

  it("handles localStorage write failure on signup", async () => {
    mockedApiRequest.mockResolvedValueOnce({
      token: "tok-fail",
      user: { id: "u4", name: "Test", email: "test@example.com" },
    });
    const setItemSpy = jest
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });

    await expect(
      authService.signup("Test", "test@example.com", "password123"),
    ).rejects.toThrow("Unable to access browser storage");

    setItemSpy.mockRestore();
  });
});
