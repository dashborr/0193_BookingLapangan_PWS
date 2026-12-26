const { DataTypes: T } = require("sequelize");
const db = require("../config/database");

module.exports = db.define("Court", {
  venueId: { type: T.INTEGER, allowNull: false },
  name: { type: T.STRING, allowNull: false, validate: { notEmpty: true } },
  sport: { type: T.STRING, allowNull: false, validate: { notEmpty: true } },
  pricePerHour: { type: T.INTEGER, allowNull: false, validate: { isInt: true, min: 0 } },
});
