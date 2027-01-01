import { AlertCircle } from "lucide-react";
import "./ErrorMessage.css";

export interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorMessage({ message, onRetry }: Readonly<ErrorMessageProps>) {
  if (!message) {
    return null;
  }

  return (
    <div className="error-banner" role="alert" aria-live="assertive">
      <span className="error-banner-icon" aria-hidden="true">
        <AlertCircle size={20} />
      </span>
      <p className="error-banner-text">{message}</p>
      {onRetry ? (
        <button type="button" className="error-banner-retry" onClick={onRetry}>
          Try again
        </button>
      ) : null}
    </div>
  );
}
