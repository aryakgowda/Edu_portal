// Dashboard : aggregate statistics + the StudentDashboardView
const express = require("express");
const pool = require("../db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

// Headline statistics for the admin home screen
router.get("/stats", authRequired, adminOnly, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM StudentProfiles) AS total_students,
       (SELECT COUNT(*) FROM Courses)         AS total_courses,
       (SELECT COUNT(*) FROM Assignments)     AS total_assignments,
       (SELECT ROUND(AVG(attendance_percentage),2) FROM StudentProfiles) AS avg_attendance,
       (SELECT COUNT(*) FROM StudentProfiles WHERE attendance_percentage < 75) AS students_short_of_attendance,
       (SELECT COUNT(*) FROM Submissions WHERE status='Pending') AS total_pending_submissions`);
  res.json(rows[0]);
});

// The StudentDashboardView (one consolidated row per student)
router.get("/view", authRequired, adminOnly, async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM StudentDashboardView ORDER BY usn");
  res.json(rows);
});

module.exports = router;
