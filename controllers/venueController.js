const { Venue } = require("../models");
const crud = require("./crudFactory");

module.exports = crud(Venue, { fields: ["name", "address", "phone"], search: ["name", "address"] });
