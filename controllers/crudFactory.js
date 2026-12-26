const { Op, cast, col, where } = require("sequelize");

// Membuat fungsi CRUDS untuk satu model.
// fields: kolom yang boleh diisi client; search: kolom untuk ?q=; owned: data milik pengguna.
module.exports = (Model, { fields, search, owned = false, publicRead = false }) => {
  const pick = (body = {}) => Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
  const scope = (req, reading) =>
    owned && req.user.role !== "admin" && !(reading && publicRead) ? { userId: req.user.id } : {};

  async function find(req, reading) {
    const id = Number(req.params.id);
    const row = Number.isSafeInteger(id) && (await Model.findOne({ where: { id, ...scope(req, reading) } }));
    if (!row) throw Object.assign(new Error("Data tidak ditemukan."), { status: 404 });
    return row;
  }

  return {
    pick,
    find,
    async getAll(req, res) {
      const page = Math.max(parseInt(req.query.page) || 1, 1);
      const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
      const filter = scope(req, true);
      if (req.query.q) {
        filter[Op.or] = search.map((f) =>
          where(cast(col(`${Model.name}.${f}`), "text"), { [Op.iLike]: `%${req.query.q}%` }));
      }
      const { rows, count } = await Model.findAndCountAll({
        where: filter, limit, offset: (page - 1) * limit, order: [["id", "ASC"]],
      });
      res.json({ data: rows, page, limit, total: count });
    },
    async getOne(req, res) {
      res.json({ data: await find(req, true) });
    },
    async create(req, res) {
      const data = pick(req.body);
      if (owned) data.userId = req.user.id;
      res.status(201).json({ data: await Model.create(data) });
    },
    async update(req, res) {
      const row = await find(req);
      res.json({ data: await row.update(pick(req.body)) });
    },
    async remove(req, res) {
      await (await find(req)).destroy();
      res.json({ message: "Data dihapus." });
    },
  };
};
