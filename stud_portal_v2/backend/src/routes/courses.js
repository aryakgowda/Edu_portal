// Course management
const express = require("express");
const pool = require("../db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.get("/", authRequired, async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM Courses ORDER BY course_code");
  res.json(rows);
});

router.post("/", authRequired, adminOnly, async (req, res) => {
  const { course_code, course_name, credits, semester, instructor } = req.body || {};
  if (!course_code || !course_name)
    return res.status(400).json({ error: "course_code and course_name are required" });
  try {
    const [r] = await pool.query(
      "INSERT INTO Courses (course_code, course_name, credits, semester, instructor) VALUES (?,?,?,?,?)",
      [course_code, course_name, credits || null, semester || null, instructor || null]
    );
    res.status(201).json({ course_id: r.insertId });
  } catch (e) {
    res.status(400).json({ error: e.sqlMessage || e.message });
  }
});

router.put("/:id", authRequired, adminOnly, async (req, res) => {
  const { course_code, course_name, credits, semester, instructor } = req.body || {};
  await pool.query(
    "UPDATE Courses SET course_code=?, course_name=?, credits=?, semester=?, instructor=? WHERE course_id=?",
    [course_code, course_name, credits || null, semester || null, instructor || null, req.params.id]
  );
  res.json({ ok: true });
});

router.delete("/:id", authRequired, adminOnly, async (req, res) => {
  await pool.query("DELETE FROM Courses WHERE course_id=?", [req.params.id]);
  res.json({ ok: true });
});

module.exports = router;
