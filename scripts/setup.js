// Jalankan sekali: membuat tabel dan akun admin.
const bcrypt = require("bcrypt");
const { sequelize, User } = require("../models");

(async () => {
  await sequelize.sync();
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (!email || !password) throw new Error("Isi ADMIN_EMAIL dan ADMIN_PASSWORD di .env");
  await User.findOrCreate({ where: { email }, defaults: { name: "Admin", role: "admin", password: await bcrypt.hash(password, 10) } });
  console.log("Database siap.");
  await sequelize.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
