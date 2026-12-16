import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ErrorMessage from "../components/ErrorMessage";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  async function handleLogout(): Promise<void> {
    setIsLoggingOut(true);
    setError("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign out.");
      setIsLoggingOut(false);
    }
  }

  if (!user) {
    return null;
  }

  return (
    <section className="page-container profile-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile</h1>
          <p className="page-subtitle">Your account information</p>
        </div>
      </div>

      <ErrorMessage message={error} />

      <div className="profile-card">
        <dl className="profile-details">
          <div className="profile-row">
            <dt className="profile-label">Name</dt>
            <dd className="profile-value">{user.name}</dd>
          </div>
          <div className="profile-row">
            <dt className="profile-label">Email</dt>
            <dd className="profile-value">{user.email}</dd>
          </div>
        </dl>

        <div className="profile-actions">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => void handleLogout()}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </div>
    </section>
  );
}
