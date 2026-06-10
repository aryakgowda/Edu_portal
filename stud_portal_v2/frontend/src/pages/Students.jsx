import { useEffect, useState } from "react";
import api from "../api.js";

const blank = { username: "", password: "", email: "", usn: "", first_name: "",
  last_name: "", dob: "", gender: "Male", phone: "", branch: "CSE", semester: 3 };

export default function Students() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(blank);
  const [msg, setMsg] = useState("");

  const load = () => api.get("/students").then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const add = async () => {
    setMsg("");
    try {
      await api.post("/students", form);
      setForm(blank);
      setMsg("Student added.");
      load();
    } catch (e) {
      setMsg(e.response?.data?.error || "Failed to add");
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this student and their account?")) return;
    await api.delete(`/students/${id}`);
    load();
  };

  return (
    <>
      <h2>Student Profiles</h2>

      <div className="panel">
        <h3>Add Student</h3>
        <div className="form-grid">
          <input placeholder="Username" value={form.username} onChange={set("username")} />
          <input placeholder="Password" value={form.password} onChange={set("password")} />
          <input placeholder="Email" value={form.email} onChange={set("email")} />
          <input placeholder="USN" value={form.usn} onChange={set("usn")} />
          <input placeholder="First name" value={form.first_name} onChange={set("first_name")} />
          <input placeholder="Last name" value={form.last_name} onChange={set("last_name")} />
          <input type="date" value={form.dob} onChange={set("dob")} />
          <select value={form.gender} onChange={set("gender")}>
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
          <input placeholder="Phone" value={form.phone} onChange={set("phone")} />
          <input placeholder="Branch" value={form.branch} onChange={set("branch")} />
          <input placeholder="Semester" type="number" value={form.semester} onChange={set("semester")} />
          <button className="btn-primary" onClick={add}>Add Student</button>
        </div>
        {msg && <div className="alert info">{msg}</div>}
      </div>

      <div className="table-wrap">
        <table>
          <thead><tr>
            <th>USN</th><th>Name</th><th>Email</th><th>Branch</th><th>Sem</th>
            <th>Attendance %</th><th></th>
          </tr></thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.student_id}>
                <td>{s.usn}</td>
                <td>{s.first_name} {s.last_name}</td>
                <td>{s.email}</td>
                <td>{s.branch}</td>
                <td>{s.semester}</td>
                <td>{s.attendance_percentage}%</td>
                <td><button className="btn-danger" onClick={() => remove(s.student_id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
