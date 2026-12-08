const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

const FLOW = ["booked", "checked-in", "in-consultation", "completed"];

exports.createAppointment = async (req, res, next) => {
  try {
    const { doctorId, timeSlot, visitType = "in-person" } = req.body;

    // (a) doctor must exist and be available
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({ success: false, message: "Doctor not found or not available" });
    }

    // (b) slot clash check (ignores cancelled appointments)
    const clash = await Appointment.findOne({
      doctorId, date: req.bookingDate, timeSlot, status: { $ne: "cancelled" },
    });
    if (clash) {
      return res.status(409).json({ success: false, message: "This slot is already booked" });
    }

    // (c) fee computed on the server; any fee from the client is ignored
    const fee = visitType === "video" ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;

    // (d) unique appointment number
    const appointmentNo = "MS" + Date.now() + Math.floor(100 + Math.random() * 900);

    // (e) save and return 201
    const appointment = await Appointment.create({
      appointmentNo, patientId: req.user.id, doctorId,
      date: req.bookingDate, timeSlot, visitType, fee,
    });
    await appointment.populate("doctorId", "name specialization");

    res.status(201).json({ success: true, data: appointment });
  } catch (err) { next(err); }
};

exports.getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate("doctorId", "name specialization");
    res.status(200).json({ success: true, data: appointments });
  } catch (err) { next(err); }
};

exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found" });
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "You can only cancel your own appointment" });
    }
    if (appointment.status !== "booked") {
      return res.status(400).json({ success: false, message: "Only booked appointments can be cancelled" });
    }
    appointment.status = "cancelled";
    await appointment.save();
    await appointment.populate("doctorId", "name specialization");
    res.status(200).json({ success: true, data: appointment });
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found" });

    const currentIndex = FLOW.indexOf(appointment.status);
    if (currentIndex === -1 || currentIndex === FLOW.length - 1) {
      return res.status(400).json({ success: false, message: `Cannot move from '${appointment.status}'` });
    }
    const next_ = FLOW[currentIndex + 1];

    // If the client sends a status, it must be exactly the next one (no skipping or going back)
    if (req.body.status && req.body.status !== next_) {
      return res.status(400).json({ success: false, message: `Invalid move. Next allowed status is '${next_}'` });
    }
    appointment.status = next_;
    await appointment.save();
    await appointment.populate("doctorId", "name specialization");
    res.status(200).json({ success: true, data: appointment });
  } catch (err) { next(err); }
};