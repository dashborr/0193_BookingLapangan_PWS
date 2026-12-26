const router = require("express").Router();
const { auth, adminOnly } = require("../middleware/auth");
const authC = require("../controllers/authController");
const { chat } = require("../controllers/chatController");

router.post("/auth/register", authC.register);
router.post("/auth/login", authC.login);
router.post("/auth/refresh", authC.refresh);
router.post("/auth/logout", authC.logout);
router.post("/chat", auth, chat);

// adminWrite: true berarti hanya admin yang boleh tambah, ubah, hapus
function resource(path, c, adminWrite) {
  const guard = adminWrite ? [auth, adminOnly] : [auth];
  router.get(path, auth, c.getAll);
  router.get(`${path}/:id`, auth, c.getOne);
  router.post(path, guard, c.create);
  router.put(`${path}/:id`, guard, c.update);
  router.delete(`${path}/:id`, guard, c.remove);
}
resource("/venues", require("../controllers/venueController"), true);
resource("/courts", require("../controllers/courtController"), true);
resource("/schedules", require("../controllers/scheduleController"), true);
resource("/bookings", require("../controllers/bookingController"), false);
resource("/reviews", require("../controllers/reviewController"), false);

module.exports = router;
