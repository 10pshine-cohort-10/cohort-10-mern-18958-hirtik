import { lazy, Suspense } from "react";
import { motion, MotionConfig } from "motion/react";
import { useAuth } from "./context/AuthContext";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import Background3D from "./components/Background3D";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import NoteEditor from "./pages/NoteEditor";
import Profile from "./pages/Profile";
import Signup from "./pages/Signup";

const Welcome = lazy(() => import("./pages/Welcome"));

function ProtectedLayout() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <MotionConfig reducedMotion="user">
          <motion.div key={pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            {pathname === "/" && user && <p className="greeting">👋 Welcome back, <b>{user.name}</b></p>}
            <Outlet />
          </motion.div>
        </MotionConfig>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Background3D />
            <Routes>
              <Route path="/welcome" element={<Suspense fallback={null}><Welcome /></Suspense>} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<ProtectedLayout />}>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/notes/new" element={<NoteEditor />} />
                  <Route path="/notes/:id" element={<NoteEditor />} />
                  <Route path="/profile" element={<Profile />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
