import { useEffect, useState } from "react";
import api from "../api.js";

const blank = { course_code: "", course_name: "", credits: 4, semester: 3, instructor: "" };

export default function Courses() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(blank);
  const [msg, setMsg] = useState("");

  const load = () => api.get("/courses").then((r) => setList(r.data));
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const add = async () => {
    setMsg("");
    try {
      await api.post("/courses", form);
      setForm(blank); load();
    } catch (e) { setMsg(e.response?.data?.error || "Failed"); }
  };
  const remove = async (id) => {
    if (!confirm("Delete this course?")) return;
    await api.delete(`/courses/${id}`); load();
  };

  return (
    <>
      <h2>Course Management</h2>
      <div className="panel">
        <h3>Add Course</h3>
        <div className="form-grid">
          <input placeholder="Code (e.g. CS36)" value={form.course_code} onChange={set("course_code")} />
          <input placeholder="Course name" value={form.course_name} onChange={set("course_name")} />
          <input placeholder="Credits" type="number" value={form.credits} onChange={set("credits")} />
          <input placeholder="Semester" type="number" value={form.semester} onChange={set("semester")} />
          <input placeholder="Instructor" value={form.instructor} onChange={set("instructor")} />
          <button className="btn-primary" onClick={add}>Add Course</button>
        </div>
        {msg && <div className="alert">{msg}</div>}
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Code</th><th>Name</th><th>Credits</th><th>Sem</th><th>Instructor</th><th></th></tr></thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.course_id}>
                <td>{c.course_code}</td><td>{c.course_name}</td><td>{c.credits}</td>
                <td>{c.semester}</td><td>{c.instructor}</td>
                <td><button className="btn-danger" onClick={() => remove(c.course_id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
