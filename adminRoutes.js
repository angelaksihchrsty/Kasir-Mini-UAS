const router = require("express").Router();
const { requireRole } = require("../middleware/authMiddleware");
const controller = require("../controllers/dashboardController");

router.get("/dashboard", requireRole("admin"), controller.adminSummary);

module.exports = router;