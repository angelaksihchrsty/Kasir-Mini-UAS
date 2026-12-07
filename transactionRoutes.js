const router = require("express").Router();
const { requireRole } = require("../middleware/authMiddleware");
const controller = require("../controllers/transactionController");
router.get("/", requireRole("admin", "kasir"), controller.index);
router.post("/", requireRole("kasir"), controller.checkout);
router.get("/:id/receipt", requireRole("admin", "kasir"), controller.receipt);
module.exports = router;
