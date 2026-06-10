// JWT verification + role guard middleware
const jwt = require("jsonwebtoken");
const SECRET = process.env.JWT_SECRET || "dev_secret";

function authRequired(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Missing token" });
  try {
    req.user = jwt.verify(token, SECRET); // { user_id, role, student_id }
    next();
  } catch (e) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

function adminOnly(req, res, next) {
  if (req.user && req.user.role === "Admin") return next();
  return res.status(403).json({ error: "Admin access required" });
}

module.exports = { authRequired, adminOnly, SECRET };
