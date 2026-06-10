import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";

export default function Navbar() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();
  if (!auth) return null;

  const isAdmin = auth.role === "Admin";
  const doLogout = () => { logout(); navigate("/login"); };

  return (
    <header className="topbar">
      <div className="brand">🎓 EduPortal</div>
      <nav className="nav">
        <NavLink to="/dashboard">Dashboard</NavLink>
        {isAdmin && <NavLink to="/students">Students</NavLink>}
        {isAdmin && <NavLink to="/courses">Courses</NavLink>}
        {isAdmin && <NavLink to="/attendance">Attendance</NavLink>}
        {isAdmin && <NavLink to="/assignments">Assignments</NavLink>}
      </nav>
      <div className="user-box">
        <span className="role-pill">{auth.role}</span>
        <span className="uname">{auth.username}</span>
        <button className="btn-ghost" onClick={doLogout} style={{ fontSize: "0.82rem" }}>
          Sign out
        </button>
      </div>
    </header>
  );
}
