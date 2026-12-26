const { Court } = require("../models");
const crud = require("./crudFactory");

module.exports = crud(Court, { fields: ["venueId", "name", "sport", "pricePerHour"], search: ["name", "sport"] });
