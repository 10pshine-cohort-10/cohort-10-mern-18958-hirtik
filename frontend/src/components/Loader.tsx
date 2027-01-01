import "./Loader.css";

export interface LoaderProps {
  label?: string;
  fullScreen?: boolean;
}

export default function Loader({ label = "Loading...", fullScreen = false }: Readonly<LoaderProps>) {
  return (
    <div
      className={fullScreen ? "loader-container loader-fullscreen" : "loader-container"}
      role="status"
      aria-live="polite"
    >
      <span className="loader-spinner" aria-hidden="true" />
      <span className="loader-label">{label}</span>
    </div>
  );
}
