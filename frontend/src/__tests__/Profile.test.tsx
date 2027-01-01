import "@testing-library/jest-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Profile from "../pages/Profile";

jest.mock("../context/AuthContext", () => ({
  useAuth: jest.fn(),
}));

const mockedUseAuth = useAuth as jest.Mock;

describe("Profile", () => {
  const logoutMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseAuth.mockReturnValue({
      user: { id: "u1", name: "Jane Doe", email: "jane@example.com" },
      isLoading: false,
      login: jest.fn(),
      signup: jest.fn(),
      logout: logoutMock,
    });
  });

  it("displays user details and triggers logout", async () => {
    const user = userEvent.setup();
    logoutMock.mockResolvedValueOnce(undefined);

    render(
      <MemoryRouter>
        <Profile />
      </MemoryRouter>,
    );

    expect(screen.getAllByText("Jane Doe").length).toBeGreaterThan(0);
    expect(screen.getAllByText("jane@example.com").length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: /sign out/i }));
    await waitFor(() => {
      expect(logoutMock).toHaveBeenCalledTimes(1);
    });
  });
});
