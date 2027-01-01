import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Mail, User as UserIcon } from "lucide-react";
import ErrorMessage from "../components/ErrorMessage";
import { useAuth } from "../context/AuthContext";
import "./Profile.css";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  async function handleLogout(): Promise<void> {
    if (isLoggingOut) {
      return;
    }
    setIsLoggingOut(true);
    setError("");
    try {
      await logout();
      void navigate("/login", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign out.");
      setIsLoggingOut(false);
    }
  }

  if (!user) {
    return null;
  }

  return (
    <section className="profile-page" aria-labelledby="profile-heading">
      <div className="profile-header">
        <h1 id="profile-heading" className="profile-title">
          Profile
        </h1>
        <p className="profile-subtitle">Your account information and session controls.</p>
      </div>

      <ErrorMessage message={error} />

      <div className="profile-card">
        <div className="profile-avatar-row">
          <div className="profile-avatar" aria-hidden="true">
            {user.name.trim().charAt(0).toUpperCase() || "U"}
          </div>
          <div>
            <p className="profile-name">{user.name}</p>
            <p className="profile-email">{user.email}</p>
          </div>
        </div>

        <dl className="profile-details">
          <div className="profile-row">
            <dt className="profile-label">
              <UserIcon size={16} aria-hidden="true" />
              <span>Name</span>
            </dt>
            <dd className="profile-value">{user.name}</dd>
          </div>
          <div className="profile-row">
            <dt className="profile-label">
              <Mail size={16} aria-hidden="true" />
              <span>Email</span>
            </dt>
            <dd className="profile-value">{user.email}</dd>
          </div>
        </dl>

        <div className="profile-actions">
          <button
            type="button"
            className="profile-logout-btn"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            <LogOut size={20} aria-hidden="true" />
            <span>{isLoggingOut ? "Signing out..." : "Sign out"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
