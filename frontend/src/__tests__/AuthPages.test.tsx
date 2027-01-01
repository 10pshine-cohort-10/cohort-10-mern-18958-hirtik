import "@testing-library/jest-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { ToastProvider } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import Login from "../pages/Login";
import Signup from "../pages/Signup";

jest.mock("../context/AuthContext", () => ({
  useAuth: jest.fn(),
}));

const mockedUseAuth = useAuth as jest.Mock;

describe("Login and Signup pages", () => {
  const loginMock = jest.fn();
  const signupMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseAuth.mockReturnValue({
      user: null,
      isLoading: false,
      login: loginMock,
      signup: signupMock,
      logout: jest.fn(),
    });
  });

  it("shows validation errors on invalid Login submit", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <MemoryRouter>
          <Login />
        </MemoryRouter>
      </ToastProvider>,
    );

    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(screen.getByText("Please enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByText("Password must be at least 8 characters.")).toBeInTheDocument();
    expect(loginMock).not.toHaveBeenCalled();
  });

  it("submits Login and displays server error on failure", async () => {
    const user = userEvent.setup();
    loginMock.mockRejectedValueOnce(new Error("Invalid email or password."));

    render(
      <ToastProvider>
        <MemoryRouter>
          <Login />
        </MemoryRouter>
      </ToastProvider>,
    );

    await user.type(screen.getByLabelText(/^email$/i), "jane@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "password123");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith("jane@example.com", "password123");
    });
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password.");
  });

  it("validates and submits Signup", async () => {
    const user = userEvent.setup();
    signupMock.mockResolvedValueOnce({
      id: "u1",
      name: "Jane",
      email: "jane@example.com",
    });

    render(
      <ToastProvider>
        <MemoryRouter>
          <Signup />
        </MemoryRouter>
      </ToastProvider>,
    );

    await user.click(screen.getByRole("button", { name: /create account/i }));
    expect(screen.getByText("Name is required.")).toBeInTheDocument();

    await user.type(screen.getByLabelText(/^name$/i), "Jane");
    await user.type(screen.getByLabelText(/^email$/i), "jane@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "password123");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(signupMock).toHaveBeenCalledWith("Jane", "jane@example.com", "password123");
    });
  });
});
