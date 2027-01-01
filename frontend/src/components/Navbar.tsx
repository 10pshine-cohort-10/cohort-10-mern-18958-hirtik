import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut, Moon, NotebookPen, Sun } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  async function handleLogout(): Promise<void> {
    if (isLoggingOut) {
      return;
    }
    setIsLoggingOut(true);
    try {
      await logout();
      void navigate("/login", { replace: true });
    } catch {
      setIsLoggingOut(false);
    }
  }

  if (!user) {
    return null;
  }

  const nextThemeLabel = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="navbar-brand-mark" aria-hidden="true">
            <NotebookPen size={20} />
          </span>
          <span>NoteFlow</span>
        </Link>

        <nav className="navbar-links" aria-label="Primary">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? "navbar-link navbar-link-active" : "navbar-link"
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              isActive ? "navbar-link navbar-link-active" : "navbar-link"
            }
          >
            Profile
          </NavLink>
        </nav>

        <div className="navbar-actions">
          <button
            type="button"
            className="navbar-icon-btn"
            onClick={toggleTheme}
            aria-label={nextThemeLabel}
            title={nextThemeLabel}
          >
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <div className="navbar-user">
            <span className="navbar-avatar" aria-hidden="true">
              {user.name.trim().charAt(0).toUpperCase() || "U"}
            </span>
            <span className="navbar-username" title={user.email}>
              {user.name}
            </span>
          </div>

          <button
            type="button"
            className="navbar-logout-btn"
            onClick={handleLogout}
            disabled={isLoggingOut}
            aria-label="Log out"
          >
            <LogOut size={20} aria-hidden="true" />
            <span className="navbar-logout-text">
              {isLoggingOut ? "Logging out..." : "Logout"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
