const bcrypt = require("bcrypt");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { User } = require("../models");

const hash = (t) => crypto.createHash("sha256").update(t).digest("hex");
const profile = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role });

async function issueTokens(user) {
  const accessToken = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "15m" });
  const refreshToken = jwt.sign({ id: user.id, jti: crypto.randomUUID() }, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" });
  await user.update({ refreshToken: hash(refreshToken) });
  return { accessToken, refreshToken };
}

async function userFromRefresh(token) {
  try {
    const { id } = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findByPk(id);
    return user && user.refreshToken === hash(token) ? user : null;
  } catch {
    return null;
  }
}
const invalid = (res) => res.status(401).json({ message: "Refresh token tidak valid." });

exports.register = async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof password !== "string" || password.length < 8) return res.status(400).json({ message: "Password minimal 8 karakter." });
  // role tidak diambil dari request, sehingga tidak bisa mendaftar sebagai admin
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ data: profile(user) });
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") return res.status(400).json({ message: "Email dan password wajib diisi." });
  const user = await User.findOne({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: "Email atau password salah." });
  res.json({ ...(await issueTokens(user)), user: profile(user) });
};

exports.refresh = async (req, res) => {
  const user = await userFromRefresh(req.body?.refreshToken);
  if (!user) return invalid(res);
  res.json(await issueTokens(user));
};

exports.logout = async (req, res) => {
  const user = await userFromRefresh(req.body?.refreshToken);
  if (!user) return invalid(res);
  await user.update({ refreshToken: null });
  res.json({ message: "Logout berhasil." });
};
