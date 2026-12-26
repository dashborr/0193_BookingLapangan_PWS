const { DataTypes: T } = require("sequelize");
const db = require("../config/database");

module.exports = db.define("Booking", {
  userId: { type: T.INTEGER, allowNull: false },
  scheduleId: { type: T.INTEGER, allowNull: false },
  status: { type: T.ENUM("pending", "confirmed", "cancelled"), allowNull: false, defaultValue: "pending" },
  note: T.STRING,
});
