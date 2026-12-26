const { Op } = require("sequelize");
const { Venue, Court, Schedule, Booking } = require("../models");

// Ringkasan data publik sebagai bahan jawaban. Data pengguna tidak dikirim ke AI.
async function buildContext() {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const courts = await Court.findAll({
    include: [Venue, { model: Schedule, required: false, where: { date: { [Op.gte]: today } },
      include: [{ model: Booking, required: false, where: { status: { [Op.ne]: "cancelled" } } }] }],
    limit: 30,
  });
  return JSON.stringify({ today, courts: courts.map((c) => ({
    lapangan: c.name, olahraga: c.sport, hargaPerJam: c.pricePerHour, venue: c.Venue.name, alamat: c.Venue.address,
    jadwalKosong: c.Schedules.filter((s) => !s.Bookings.length).slice(0, 15)
      .map((s) => ({ scheduleId: s.id, tanggal: s.date, mulai: s.startTime, selesai: s.endTime })),
  })) });
}

exports.chat = async (req, res) => {
  const message = req.body?.message;
  if (typeof message !== "string" || !message.trim() || message.length > 500) {
    return res.status(400).json({ message: "Pesan wajib diisi (maksimal 500 karakter)." });
  }
  if (!process.env.GEMINI_API_KEY) return res.status(503).json({ message: "Chatbot belum dikonfigurasi." });
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: "Kamu asisten booking lapangan. Jawab singkat dalam bahasa Indonesia, teks biasa, hanya berdasarkan DATA. Jika tidak ada di DATA, katakan tidak tahu. Kamu tidak bisa membuat booking; arahkan ke POST /api/bookings.\nDATA: " + (await buildContext()) }] },
      contents: [{ role: "user", parts: [{ text: message }] }],
    }),
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  const body = response?.ok ? await response.json() : null;
  const reply = body?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("");
  if (!reply) return res.status(502).json({ message: "Chatbot sedang tidak bisa menjawab. Coba lagi." });
  res.json({ reply });
};
