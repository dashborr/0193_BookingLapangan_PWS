module.exports = (err, req, res, next) => {
  const map = {
    SequelizeValidationError: [400],
    SequelizeUniqueConstraintError: [409, "Data sudah ada."],
    SequelizeForeignKeyConstraintError: [409, "Relasi tidak valid atau data masih dipakai."],
    SequelizeDatabaseError: [400, "Format data tidak valid."],
  };
  // 23001 dan 23503: kode PostgreSQL untuk pelanggaran relasi
  const relasi = ["23001", "23503"].includes(err.original?.code);
  const name = relasi ? "SequelizeForeignKeyConstraintError" : err.name;
  const [status, message] = map[name] || [err.status || 500];
  if (status === 500) console.error(err);
  res.status(status).json({ message: message || (status === 500 ? "Terjadi kesalahan server." : err.message) });
};