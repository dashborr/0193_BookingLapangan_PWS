const str = { type: "string" }, int = { type: "integer" };
const obj = (properties) => ({ type: "object", properties });
const body = (p) => ({ required: true, content: { "application/json": { schema: obj(p) } } });
const out = (description, p) => ({ description, content: { "application/json": { schema: obj(p) } } });
const message = out("Gagal", { message: str });
const errors = { 400: message, 401: message, 403: message, 404: message, 409: message };
const op = (tag, summary, extra, ok, p, secure = true) => ({
  tags: [tag], summary, ...extra, security: secure ? [{ bearer: [] }] : [],
  responses: { [ok]: out("Berhasil", p), ...errors },
});
const q = (name, schema) => ({ name, in: "query", schema });
const id = [{ name: "id", in: "path", required: true, schema: int }];

const tokens = { accessToken: str, refreshToken: str };
const cred = { email: str, password: str };
const paths = {
  "/auth/register": { post: op("Auth", "Daftar", { requestBody: body({ name: str, ...cred }) }, 201, { data: obj({ id: int, name: str, email: str, role: str }) }, false) },
  "/auth/login": { post: op("Auth", "Login", { requestBody: body(cred) }, 200, tokens, false) },
  "/auth/refresh": { post: op("Auth", "Perbarui token", { requestBody: body({ refreshToken: str }) }, 200, tokens, false) },
  "/auth/logout": { post: op("Auth", "Logout", { requestBody: body({ refreshToken: str }) }, 200, { message: str }, false) },
  "/chat": { post: op("Chatbot", "Tanya chatbot", { requestBody: body({ message: str }) }, 200, { reply: str }) },
};
const resources = {
  venues: { name: str, address: str, phone: str },
  courts: { venueId: int, name: str, sport: str, pricePerHour: int },
  schedules: { courtId: int, date: { type: "string", format: "date" }, startTime: str, endTime: str },
  bookings: { scheduleId: int, status: { type: "string", enum: ["pending", "confirmed", "cancelled"] }, note: str },
  reviews: { courtId: int, rating: int, comment: str },
};
for (const [name, p] of Object.entries(resources)) {
  const data = obj({ id: int, ...p });
  paths[`/${name}`] = {
    get: op(name, "Daftar dan cari", { parameters: [q("q", str), q("page", int), q("limit", int)] }, 200, { data: { type: "array", items: data }, page: int, limit: int, total: int }),
    post: op(name, "Tambah", { requestBody: body(p) }, 201, { data }),
  };
  paths[`/${name}/{id}`] = {
    get: op(name, "Detail", { parameters: id }, 200, { data }),
    put: op(name, "Ubah", { parameters: id, requestBody: body(p) }, 200, { data }),
    delete: op(name, "Hapus", { parameters: id }, 200, { message: str }),
  };
}

module.exports = {
  openapi: "3.0.3",
  info: { title: "API Booking Lapangan", version: "1.0.0", description: "Tambah/ubah/hapus venues, courts, dan schedules khusus admin." },
  servers: [{ url: "/api" }],
  components: { securitySchemes: { bearer: { type: "http", scheme: "bearer", bearerFormat: "JWT" } } },
  paths,
};
