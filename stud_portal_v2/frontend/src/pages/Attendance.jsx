import { useEffect, useState } from "react";
import api from "../api.js";

export default function Attendance() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [below, setBelow] = useState([]);
  const [form, setForm] = useState({ student_id: "", course_id: "",
    attendance_date: new Date().toISOString().slice(0, 10), status: "Present" });
  const [msg, setMsg] = useState("");

  const loadBelow = () => api.get("/attendance/below75").then((r) => setBelow(r.data));
  useEffect(() => {
    api.get("/students").then((r) => setStudents(r.data));
    api.get("/courses").then((r) => setCourses(r.data));
    loadBelow();
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const mark = async () => {
    setMsg("");
    if (!form.student_id || !form.course_id) { setMsg("Select student and course"); return; }
    try {
      const { data } = await api.post("/attendance", form);
      setMsg(`Recorded. Attendance recomputed by trigger → ${data.attendance_percentage}%`);
      loadBelow();
    } catch (e) { setMsg(e.response?.data?.error || "Failed"); }
  };

  return (
    <>
      <h2>Attendance Management</h2>
      <div className="panel">
        <h3>Mark Attendance</h3>
        <div className="form-grid">
          <select value={form.student_id} onChange={set("student_id")}>
            <option value="">— Select student —</option>
            {students.map((s) => (
              <option key={s.student_id} value={s.student_id}>{s.usn} — {s.first_name} {s.last_name}</option>
            ))}
          </select>
          <select value={form.course_id} onChange={set("course_id")}>
            <option value="">— Select course —</option>
            {courses.map((c) => (
              <option key={c.course_id} value={c.course_id}>{c.course_code} — {c.course_name}</option>
            ))}
          </select>
          <input type="date" value={form.attendance_date} onChange={set("attendance_date")} />
          <select value={form.status} onChange={set("status")}>
            <option>Present</option><option>Absent</option>
          </select>
          <button className="btn-primary" onClick={mark}>Mark</button>
        </div>
        {msg && <div className="alert info">{msg}</div>}
        <p className="muted small">Inserting a record fires the <code>trg_update_attendance_pct</code> trigger,
          which recalculates the student's attendance percentage automatically.</p>
      </div>

      <h3>Students Below 75%</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>USN</th><th>Name</th><th>Branch</th><th>Sem</th><th>Attendance %</th></tr></thead>
          <tbody>
            {below.length === 0 && <tr><td colSpan="5" className="muted">No shortage 🎉</td></tr>}
            {below.map((r) => (
              <tr key={r.usn}>
                <td>{r.usn}</td><td>{r.student_name}</td><td>{r.branch}</td><td>{r.semester}</td>
                <td className="pct-bad">{r.attendance_percentage}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
