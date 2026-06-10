import { Navigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";

// Guards routes. If adminOnly is set, students are redirected to their dashboard.
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { auth } = useAuth();
  if (!auth) return <Navigate to="/login" replace />;
  if (adminOnly && auth.role !== "Admin") return <Navigate to="/dashboard" replace />;
  return children;
}
