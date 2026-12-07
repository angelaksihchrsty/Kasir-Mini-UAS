const router = require("express").Router();
const { requireRole } = require("../middleware/authMiddleware");
const controller = require("../controllers/categoryController");
router.get("/", requireRole("admin", "kasir"), controller.index);
router.post("/", requireRole("admin"), controller.store);
router.put("/:id", requireRole("admin"), controller.update);
router.delete("/:id", requireRole("admin"), controller.destroy);
module.exports = router;
