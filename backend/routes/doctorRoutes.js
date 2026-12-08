const router = require("express").Router();
const { getDoctors, toggleAvailability } = require("../controllers/doctorController");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

router.get("/", getDoctors);
router.patch("/:id", authGuard, authorize("doctor"), toggleAvailability);

module.exports = router;