import type { ReactNode } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "./Loader";

export interface ProtectedRouteProps {
  children?: ReactNode;
}

export default function ProtectedRoute({ children }: Readonly<ProtectedRouteProps>) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <Loader fullScreen label="Restoring session..." />;
  }

  if (!user) {
    return <Navigate to={window.location.pathname === "/" ? "/welcome" : "/login"} replace state={{ from: location }} />;
  }

  return children ? <>{children}</> : <Outlet />;
}
