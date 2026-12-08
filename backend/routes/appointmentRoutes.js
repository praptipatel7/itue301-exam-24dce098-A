const router = require("express").Router();
const ctrl = require("../controllers/appointmentController");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");

router.post("/", authGuard, authorize("patient"), validateAppointment, ctrl.createAppointment);
router.get("/my", authGuard, authorize("patient"), ctrl.getMyAppointments);
router.patch("/:id/cancel", authGuard, authorize("patient"), ctrl.cancelAppointment);
router.patch("/:id/status", authGuard, authorize("doctor"), ctrl.updateStatus);

module.exports = router;