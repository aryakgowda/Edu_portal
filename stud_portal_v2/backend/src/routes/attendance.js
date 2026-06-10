// Attendance management. Inserting a row fires the DB trigger that recomputes
// attendance_percentage in StudentProfiles automatically.
const express = require("express");
const pool = require("../db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

// Mark attendance for a student in a course on a date
router.post("/", authRequired, adminOnly, async (req, res) => {
  const { student_id, course_id, attendance_date, status } = req.body || {};
  if (!student_id || !course_id || !attendance_date || !status)
    return res.status(400).json({ error: "student_id, course_id, attendance_date, status are required" });
  try {
    await pool.query(
      "INSERT INTO Attendance (student_id, course_id, attendance_date, status) VALUES (?,?,?,?)",
      [student_id, course_id, attendance_date, status]
    );
    // Return the freshly recomputed percentage (set by the trigger)
    const [r] = await pool.query(
      "SELECT attendance_percentage FROM StudentProfiles WHERE student_id=?", [student_id]);
    res.status(201).json({ ok: true, attendance_percentage: r[0]?.attendance_percentage });
  } catch (e) {
    res.status(400).json({ error: e.sqlMessage || e.message });
  }
});

// Attendance log for one student
router.get("/student/:id", authRequired, async (req, res) => {
  const id = Number(req.params.id);
  if (req.user.role === "Student" && req.user.student_id !== id)
    return res.status(403).json({ error: "Forbidden" });
  const [rows] = await pool.query(
    `SELECT a.attendance_id, c.course_code, c.course_name, a.attendance_date, a.status
       FROM Attendance a JOIN Courses c ON a.course_id = c.course_id
      WHERE a.student_id = ? ORDER BY a.attendance_date`, [id]);
  res.json(rows);
});

// COMPLEX QUERY 1 : students whose overall attendance is below 75%
router.get("/below75", authRequired, adminOnly, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT sp.usn,
            CONCAT(sp.first_name,' ',sp.last_name) AS student_name,
            sp.branch, sp.semester, sp.attendance_percentage
       FROM StudentProfiles sp
      WHERE sp.attendance_percentage < 75
      ORDER BY sp.attendance_percentage ASC`);
  res.json(rows);
});

module.exports = router;
