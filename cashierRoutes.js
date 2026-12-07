const router = require("express").Router();
const { requireRole } = require("../middleware/authMiddleware");
const controller = require("../controllers/dashboardController");
router.get("/dashboard", requireRole("kasir"), controller.cashierSummary);
module.exports = router;
