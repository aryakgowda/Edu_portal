// Student profile management + per-student report (stored procedure)
const express = require("express");
const pool = require("../db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

// List all student profiles (admin)
router.get("/", authRequired, adminOnly, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT sp.student_id, sp.usn, sp.first_name, sp.last_name, sp.gender,
            sp.phone, sp.branch, sp.semester, sp.attendance_percentage,
            u.email, u.username
       FROM StudentProfiles sp
       JOIN Users u ON sp.user_id = u.user_id
      ORDER BY sp.usn`
  );
  res.json(rows);
});

// Get one profile. A student may read only their own profile.
router.get("/:id", authRequired, async (req, res) => {
  const id = Number(req.params.id);
  if (req.user.role === "Student" && req.user.student_id !== id)
    return res.status(403).json({ error: "Forbidden" });
  const [rows] = await pool.query(
    `SELECT sp.*, u.email, u.username
       FROM StudentProfiles sp JOIN Users u ON sp.user_id = u.user_id
      WHERE sp.student_id = ?`,
    [id]
  );
  if (!rows.length) return res.status(404).json({ error: "Not found" });
  res.json(rows[0]);
});

// Create a student (creates a Users row + a StudentProfiles row)
router.post("/", authRequired, adminOnly, async (req, res) => {
  const { username, password, email, usn, first_name, last_name,
          dob, gender, phone, branch, semester } = req.body || {};
  if (!username || !password || !email || !usn || !first_name)
    return res.status(400).json({ error: "username, password, email, usn, first_name are required" });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [u] = await conn.query(
      "INSERT INTO Users (username, password, role, email) VALUES (?,?,'Student',?)",
      [username, password, email]
    );
    const [s] = await conn.query(
      `INSERT INTO StudentProfiles
         (user_id, usn, first_name, last_name, dob, gender, phone, branch, semester)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [u.insertId, usn, first_name, last_name || null, dob || null,
       gender || null, phone || null, branch || null, semester || null]
    );
    await conn.commit();
    res.status(201).json({ student_id: s.insertId, user_id: u.insertId });
  } catch (e) {
    await conn.rollback();
    res.status(400).json({ error: e.sqlMessage || e.message });
  } finally {
    conn.release();
  }
});

// Update profile fields
router.put("/:id", authRequired, adminOnly, async (req, res) => {
  const { first_name, last_name, dob, gender, phone, branch, semester } = req.body || {};
  await pool.query(
    `UPDATE StudentProfiles
        SET first_name=?, last_name=?, dob=?, gender=?, phone=?, branch=?, semester=?
      WHERE student_id=?`,
    [first_name, last_name, dob || null, gender || null, phone || null,
     branch || null, semester || null, req.params.id]
  );
  res.json({ ok: true });
});

// Delete a student (cascades to Users -> profile -> attendance/submissions)
router.delete("/:id", authRequired, adminOnly, async (req, res) => {
  const [rows] = await pool.query(
    "SELECT user_id FROM StudentProfiles WHERE student_id=?", [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: "Not found" });
  // Deleting the Users row cascades to the profile and all child rows
  await pool.query("DELETE FROM Users WHERE user_id=?", [rows[0].user_id]);
  res.json({ ok: true });
});

// Per-student academic report via the GetStudentReport stored procedure
router.get("/:id/report", authRequired, async (req, res) => {
  const id = Number(req.params.id);
  if (req.user.role === "Student" && req.user.student_id !== id)
    return res.status(403).json({ error: "Forbidden" });
  const [result] = await pool.query("CALL GetStudentReport(?)", [id]);
  // For CALL, result[0] holds the SELECT rows
  const rows = Array.isArray(result[0]) ? result[0] : result;
  if (!rows.length) return res.status(404).json({ error: "Not found" });
  res.json(rows[0]);
});

module.exports = router;
