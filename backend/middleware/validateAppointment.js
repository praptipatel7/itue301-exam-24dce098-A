const mongoose = require("mongoose");

const SLOTS = ["09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30"];
const TYPES = ["in-person", "video"];

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const bad = (message) => res.status(400).json({ success: false, message });

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) return bad("Invalid doctorId");

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return bad("Date must be in YYYY-MM-DD format");
  // Store the date at midnight UTC so same-day bookings compare equal
  const bookingDate = new Date(date + "T00:00:00.000Z");
  if (isNaN(bookingDate.getTime())) return bad("Invalid date");

  const now = new Date();
  const todayUTC = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (bookingDate < todayUTC) return bad("Date cannot be in the past");

  if (!SLOTS.includes(timeSlot)) return bad("Invalid time slot");
  if (visitType && !TYPES.includes(visitType)) return bad("Invalid visit type");

  req.bookingDate = bookingDate; // pass the clean date to the controller
  next();
};