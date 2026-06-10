// Authentication routes : POST /api/auth/login
const express = require("express");
const jwt = require("jsonwebtoken");
const pool = require("../db");
const { SECRET } = require("../middleware/auth");

const router = express.Router();

// Login for both Student and Admin. The role is read from the Users table.
// NOTE: passwords are stored in plain text to keep the seed data runnable for a
// college demo. In production, store a bcrypt hash and compare with bcrypt.compare().
router.post("/login", async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password)
    return res.status(400).json({ error: "username and password are required" });

  try {
    const [rows] = await pool.query(
      "SELECT user_id, username, password, role FROM Users WHERE username = ?",
      [username]
    );
    if (rows.length === 0 || rows[0].password !== password)
      return res.status(401).json({ error: "Invalid credentials" });

    const user = rows[0];

    // For students, attach their student_id so the UI can load their own data
    let student_id = null;
    if (user.role === "Student") {
      const [sp] = await pool.query(
        "SELECT student_id FROM StudentProfiles WHERE user_id = ?",
        [user.user_id]
      );
      student_id = sp.length ? sp[0].student_id : null;
    }

    const payload = { user_id: user.user_id, role: user.role, student_id };
    const token = jwt.sign(payload, SECRET, { expiresIn: "8h" });

    res.json({ token, role: user.role, username: user.username, user_id: user.user_id, student_id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
