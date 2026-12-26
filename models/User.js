const { DataTypes: T } = require("sequelize");
const db = require("../config/database");

module.exports = db.define("User", {
  name: { type: T.STRING, allowNull: false, validate: { notEmpty: true } },
  email: { type: T.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
  password: { type: T.STRING, allowNull: false },
  role: { type: T.ENUM("admin", "user"), allowNull: false, defaultValue: "user" },
  refreshToken: T.TEXT,
});
