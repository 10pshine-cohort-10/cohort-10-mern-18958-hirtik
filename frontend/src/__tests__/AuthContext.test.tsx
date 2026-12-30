import "@testing-library/jest-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthProvider, useAuth } from "../context/AuthContext";
import * as authService from "../services/authService";

jest.mock("../services/authService");
const mockedAuthService = authService as jest.Mocked<typeof authService>;

function AuthHarness() {
  const { user, isLoading, login, signup, logout } = useAuth();
  return (
    <div>
      <span data-testid="loading">{String(isLoading)}</span>
      <span data-testid="user">{user ? user.email : "none"}</span>
      <button type="button" onClick={() => void login("a@b.com", "password123").catch(() => {})}>
        Login
      </button>
      <button type="button" onClick={() => void signup("A", "a@b.com", "password123").catch(() => {})}>
        Signup
      </button>
      <button type="button" onClick={() => void logout().catch(() => {})}>
        Logout
      </button>
    </div>
  );
}

describe("AuthContext", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("restores initial session and handles login, signup, logout", async () => {
    const user = userEvent.setup();
    mockedAuthService.getCurrentUser.mockResolvedValueOnce({
      id: "u1",
      name: "Initial",
      email: "init@example.com",
    });
    mockedAuthService.logout.mockResolvedValueOnce();
    mockedAuthService.login.mockResolvedValueOnce({
      id: "u2",
      name: "Logged",
      email: "a@b.com",
    });
    mockedAuthService.signup.mockResolvedValueOnce({
      id: "u3",
      name: "Signed",
      email: "signed@b.com",
    });

    render(
      <AuthProvider>
        <AuthHarness />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("loading")).toHaveTextContent("false");
    });
    expect(screen.getByTestId("user")).toHaveTextContent("init@example.com");

    await user.click(screen.getByRole("button", { name: "Logout" }));
    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("none");
    });

    await user.click(screen.getByRole("button", { name: "Login" }));
    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("a@b.com");
    });

    await user.click(screen.getByRole("button", { name: "Signup" }));
    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("signed@b.com");
    });

    mockedAuthService.login.mockRejectedValueOnce(new Error("Bad login"));
    await user.click(screen.getByRole("button", { name: "Login" }));
    await waitFor(() => {
      expect(mockedAuthService.login).toHaveBeenCalledTimes(2);
    });
  });
});
