import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import App from "../App";
import * as authService from "../services/authService";
import * as notesService from "../services/notesService";

jest.mock("../services/authService");
jest.mock("../services/notesService");

const mockedAuthService = authService as jest.Mocked<typeof authService>;
const mockedNotesService = notesService as jest.Mocked<typeof notesService>;

describe("App routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.history.pushState({}, "", "/");
  });

  it("redirects / to the welcome page when logged out", async () => {
    mockedAuthService.getCurrentUser.mockResolvedValueOnce(null);

    render(<App />);

    expect(await screen.findByText("Your thoughts. Beautifully organized.")).toBeInTheDocument();
  });

  it("renders dashboard on / when logged in", async () => {
    mockedAuthService.getCurrentUser.mockResolvedValueOnce({
      id: "u1",
      name: "Jane",
      email: "jane@example.com",
    });
    mockedNotesService.getNotes.mockResolvedValueOnce([]);

    render(<App />);

    expect(await screen.findByText("Your Notes")).toBeInTheDocument();
  });
});
