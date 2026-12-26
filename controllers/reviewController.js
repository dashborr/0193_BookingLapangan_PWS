const { Review } = require("../models");
const crud = require("./crudFactory");

module.exports = crud(Review, { fields: ["courtId", "rating", "comment"], search: ["comment"], owned: true, publicRead: true });
