// Assignment management + submission tracking
const express = require("express");
const pool = require("../db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

// List assignments (with their course)
router.get("/", authRequired, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT a.assignment_id, a.title, a.description, a.due_date, a.max_marks,
            c.course_code, c.course_name
       FROM Assignments a JOIN Courses c ON a.course_id = c.course_id
      ORDER BY a.due_date`);
  res.json(rows);
});

// Create assignment
router.post("/", authRequired, adminOnly, async (req, res) => {
  const { course_id, title, description, due_date, max_marks } = req.body || {};
  if (!course_id || !title)
    return res.status(400).json({ error: "course_id and title are required" });
  const [r] = await pool.query(
    "INSERT INTO Assignments (course_id, title, description, due_date, max_marks) VALUES (?,?,?,?,?)",
    [course_id, title, description || null, due_date || null, max_marks || null]);
  res.status(201).json({ assignment_id: r.insertId });
});

// Assignments + submission status for one student
router.get("/student/:id", authRequired, async (req, res) => {
  const id = Number(req.params.id);
  if (req.user.role === "Student" && req.user.student_id !== id)
    return res.status(403).json({ error: "Forbidden" });
  const [rows] = await pool.query(
    `SELECT a.assignment_id, a.title, c.course_name, a.due_date, a.max_marks,
            s.status, s.marks_obtained, s.submission_date
       FROM Submissions s
       JOIN Assignments a ON s.assignment_id = a.assignment_id
       JOIN Courses c ON a.course_id = c.course_id
      WHERE s.student_id = ?
      ORDER BY a.due_date`, [id]);
  res.json(rows);
});

// COMPLEX QUERY 2 : every pending (unsubmitted) assignment, per student
router.get("/pending", authRequired, adminOnly, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT sp.usn,
            CONCAT(sp.first_name,' ',sp.last_name) AS student_name,
            c.course_name, a.title AS pending_assignment, a.due_date
       FROM Submissions s
       JOIN StudentProfiles sp ON s.student_id    = sp.student_id
       JOIN Assignments    a   ON s.assignment_id = a.assignment_id
       JOIN Courses        c   ON a.course_id     = c.course_id
      WHERE s.status = 'Pending'
      ORDER BY sp.usn, a.due_date`);
  res.json(rows);
});

// Mark a submission as submitted (records marks)
router.put("/submission/:id", authRequired, adminOnly, async (req, res) => {
  const { marks_obtained, submission_date } = req.body || {};
  await pool.query(
    `UPDATE Submissions
        SET status='Submitted', marks_obtained=?, submission_date=?
      WHERE submission_id=?`,
    [marks_obtained || null, submission_date || new Date().toISOString().slice(0, 10), req.params.id]);
  res.json({ ok: true });
});

module.exports = router;
