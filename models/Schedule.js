const { DataTypes: T } = require("sequelize");
const db = require("../config/database");

module.exports = db.define("Schedule", {
  courtId: { type: T.INTEGER, allowNull: false },
  date: { type: T.DATEONLY, allowNull: false, validate: { isDate: true } },
  startTime: { type: T.TIME, allowNull: false },
  endTime: {
    type: T.TIME, allowNull: false,
    validate: { afterStart(v) { if (v <= this.startTime) throw new Error("endTime harus setelah startTime"); } },
  },
});
