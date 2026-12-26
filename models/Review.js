const { DataTypes: T } = require("sequelize");
const db = require("../config/database");

module.exports = db.define("Review", {
  userId: { type: T.INTEGER, allowNull: false },
  courtId: { type: T.INTEGER, allowNull: false },
  rating: { type: T.INTEGER, allowNull: false, validate: { isInt: true, min: 1, max: 5 } },
  comment: T.STRING,
});
