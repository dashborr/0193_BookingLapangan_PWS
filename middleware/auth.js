const jwt = require("jsonwebtoken");
const { User } = require("../models");

async function auth(req, res, next) {
  const [type, token] = (req.headers.authorization || "").split(" ");
  if (type !== "Bearer" || !token) return res.status(401).json({ message: "Token tidak ditemukan." });
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Token tidak valid atau kedaluwarsa." });
  }
  req.user = await User.findByPk(payload.id);
  if (!req.user) return res.status(401).json({ message: "Pengguna tidak ditemukan." });
  next();
}

const adminOnly = (req, res, next) =>
  req.user.role === "admin" ? next() : res.status(403).json({ message: "Khusus admin." });

module.exports = { auth, adminOnly };
