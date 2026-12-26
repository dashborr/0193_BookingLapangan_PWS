const { Schedule } = require("../models");
const crud = require("./crudFactory");

module.exports = crud(Schedule, { fields: ["courtId", "date", "startTime", "endTime"], search: ["date"] });
