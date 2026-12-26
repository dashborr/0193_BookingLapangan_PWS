require("dotenv").config();
const { Sequelize } = require("sequelize");

module.exports = new Sequelize(process.env.POSTGRES_URL, {
  dialect: "postgres",
  dialectModule: require("pg"), // wajib agar driver ikut ter-bundle di Vercel
  logging: false,
  dialectOptions: process.env.DB_SSL === "true" ? { ssl: { require: true, rejectUnauthorized: false } } : {},
});
