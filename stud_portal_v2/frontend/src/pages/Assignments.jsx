import { useEffect, useState } from "react";
import api from "../api.js";

export default function Assignments() {
  const [list, setList] = useState([]);
  const [courses, setCourses] = useState([]);
  const [pending, setPending] = useState([]);
  const [form, setForm] = useState({ course_id: "", title: "", description: "",
    due_date: "", max_marks: 20 });
  const [msg, setMsg] = useState("");

  const loadAll = () => {
    api.get("/assignments").then((r) => setList(r.data));
    api.get("/assignments/pending").then((r) => setPending(r.data));
  };
  useEffect(() => {
    api.get("/courses").then((r) => setCourses(r.data));
    loadAll();
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const add = async () => {
    setMsg("");
    if (!form.course_id || !form.title) { setMsg("Course and title are required"); return; }
    try {
      await api.post("/assignments", form);
      setForm({ course_id: "", title: "", description: "", due_date: "", max_marks: 20 });
      loadAll();
    } catch (e) { setMsg(e.response?.data?.error || "Failed"); }
  };

  return (
    <>
      <h2>Assignment Management</h2>
      <div className="panel">
        <h3>Add Assignment</h3>
        <div className="form-grid">
          <select value={form.course_id} onChange={set("course_id")}>
            <option value="">— Select course —</option>
            {courses.map((c) => (
              <option key={c.course_id} value={c.course_id}>{c.course_code} — {c.course_name}</option>
            ))}
          </select>
          <input placeholder="Title" value={form.title} onChange={set("title")} />
          <input placeholder="Description" value={form.description} onChange={set("description")} />
          <input type="date" value={form.due_date} onChange={set("due_date")} />
          <input type="number" placeholder="Max marks" value={form.max_marks} onChange={set("max_marks")} />
          <button className="btn-primary" onClick={add}>Add Assignment</button>
        </div>
        {msg && <div className="alert info">{msg}</div>}
      </div>

      <div className="two-col">
        <div>
          <h3>All Assignments</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Title</th><th>Course</th><th>Due</th><th>Max</th></tr></thead>
              <tbody>
                {list.map((a) => (
                  <tr key={a.assignment_id}>
                    <td>{a.title}</td><td>{a.course_code}</td><td>{a.due_date}</td><td>{a.max_marks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h3>Pending Submissions</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>USN</th><th>Student</th><th>Assignment</th><th>Due</th></tr></thead>
              <tbody>
                {pending.map((r, i) => (
                  <tr key={i}>
                    <td>{r.usn}</td><td>{r.student_name}</td>
                    <td>{r.pending_assignment}</td><td>{r.due_date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
