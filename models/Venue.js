const { DataTypes: T } = require("sequelize");
const db = require("../config/database");

module.exports = db.define("Venue", {
  name: { type: T.STRING, allowNull: false, validate: { notEmpty: true } },
  address: { type: T.STRING, allowNull: false, validate: { notEmpty: true } },
  phone: T.STRING,
});
