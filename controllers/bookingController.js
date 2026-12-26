const { Op } = require("sequelize");
const { sequelize, Booking, Schedule } = require("../models");
const crud = require("./crudFactory");

const base = crud(Booking, { fields: ["scheduleId", "status", "note"], search: ["status", "note"], owned: true });
const fail = (status, message) => Object.assign(new Error(message), { status });

// Mengunci jadwal agar dua orang tidak bisa memesan slot yang sama bersamaan.
async function ensureFree(scheduleId, ignoreId, transaction) {
  const schedule = await Schedule.findByPk(scheduleId, { transaction, lock: true });
  if (!schedule) throw fail(404, "Jadwal tidak ditemukan.");
  if (new Date(`${schedule.date}T${schedule.startTime}+07:00`) < new Date()) throw fail(400, "Jadwal sudah lewat.");
  const taken = await Booking.findOne({
    where: { scheduleId, status: { [Op.ne]: "cancelled" }, id: { [Op.ne]: ignoreId } }, transaction,
  });
  if (taken) throw fail(409, "Jadwal sudah dipesan.");
}

// User biasa hanya boleh membatalkan, admin boleh mengubah status apa saja.
function checkStatus(req, status) {
  if (status && req.user.role !== "admin" && status !== "cancelled") throw fail(403, "Hanya admin yang boleh mengubah status ini.");
}

module.exports = {
  ...base,
  async create(req, res) {
    const { scheduleId, note } = base.pick(req.body);
    if (!scheduleId) throw fail(400, "scheduleId wajib diisi.");
    const row = await sequelize.transaction(async (t) => {
      await ensureFree(scheduleId, 0, t);
      return Booking.create({ scheduleId, note, userId: req.user.id }, { transaction: t });
    });
    res.status(201).json({ data: row });
  },
  async update(req, res) {
    const row = await base.find(req);
    const data = base.pick(req.body);
    checkStatus(req, data.status);
    await sequelize.transaction(async (t) => {
      const next = { ...row.get(), ...data };
      const changed = data.scheduleId !== undefined || (row.status === "cancelled" && next.status !== "cancelled");
      if (changed && next.status !== "cancelled") await ensureFree(next.scheduleId, row.id, t);
      await row.update(data, { transaction: t });
    });
    res.json({ data: row });
  },
};
