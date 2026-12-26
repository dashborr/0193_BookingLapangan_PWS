require("dotenv").config();
const express = require("express");

const app = express();
app.use(express.json());
app.get("/", (req, res) => res.redirect("/api-docs"));
app.get("/openapi.json", (req, res) => res.json(require("./docs/openapi")));
app.get("/api-docs", (req, res) => res.send(require("./views/swagger")));
app.get("/chat", (req, res) => res.send(require("./views/chat")));
app.use("/api", require("./routes"));
app.use((req, res) => res.status(404).json({ message: "Endpoint tidak ditemukan." }));
app.use(require("./middleware/errorHandler"));

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`http://localhost:${port}/api-docs`));
}
module.exports = app;
