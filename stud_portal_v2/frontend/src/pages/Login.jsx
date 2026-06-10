import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api.js";
import { useAuth } from "../auth.jsx";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async () => {
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post("/auth/login", { username, password });
      login(data);
      navigate("/dashboard");
    } catch (e) {
      setError(e.response?.data?.error || "Login failed");
    } finally {
      setBusy(false);
    }
  };

  const onKey = (e) => { if (e.key === "Enter") submit(); };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <h1>🎓 Student Portal</h1>
        <p className="muted">Sign in to continue</p>
        <label>Username</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)}
               onKeyDown={onKey} placeholder="admin / shashank" />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
               onKeyDown={onKey} placeholder="••••••••" />
        {error && <div className="alert">{error}</div>}
        <button className="btn-primary" disabled={busy} onClick={submit}>
          {busy ? "Signing in…" : "Login"}
        </button>
        <div className="hint">
          <strong>Demo accounts</strong><br />
          Admin → <code>admin / Admin@123</code><br />
          Student → <code>shashank / Pass@101</code>
        </div>
      </div>
    </div>
  );
}
