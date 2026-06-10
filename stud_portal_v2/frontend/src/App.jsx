import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Students from "./pages/Students.jsx";
import Courses from "./pages/Courses.jsx";
import Attendance from "./pages/Attendance.jsx";
import Assignments from "./pages/Assignments.jsx";

export default function App() {
  const { auth } = useAuth();
  return (
    <>
      <Navbar />
      <main className="content">
        <Routes>
          <Route path="/login" element={auth ? <Navigate to="/dashboard" /> : <Login />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/students" element={<ProtectedRoute adminOnly><Students /></ProtectedRoute>} />
          <Route path="/courses" element={<ProtectedRoute adminOnly><Courses /></ProtectedRoute>} />
          <Route path="/attendance" element={<ProtectedRoute adminOnly><Attendance /></ProtectedRoute>} />
          <Route path="/assignments" element={<ProtectedRoute adminOnly><Assignments /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to={auth ? "/dashboard" : "/login"} />} />
        </Routes>
      </main>
    </>
  );
}
