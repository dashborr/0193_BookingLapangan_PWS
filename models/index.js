const sequelize = require("../config/database");
const User = require("./User");
const Venue = require("./Venue");
const Court = require("./Court");
const Schedule = require("./Schedule");
const Booking = require("./Booking");
const Review = require("./Review");

// One-to-Many. RESTRICT: data induk tidak bisa dihapus selama masih dipakai.
function relate(parent, child, foreignKey) {
  parent.hasMany(child, { foreignKey, onDelete: "RESTRICT" });
  child.belongsTo(parent, { foreignKey });
}
relate(Venue, Court, "venueId");
relate(Court, Schedule, "courtId");
relate(Schedule, Booking, "scheduleId");
relate(User, Booking, "userId");
relate(User, Review, "userId");
relate(Court, Review, "courtId");

module.exports = { sequelize, User, Venue, Court, Schedule, Booking, Review };
