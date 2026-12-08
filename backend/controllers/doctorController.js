const Doctor = require("../models/Doctor");
const cache = require("../utils/cache");

exports.getDoctors = async (req, res, next) => {
  try {
    const cached = cache.get("doctors:all");
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({ success: true, data: cached });
    }
    const doctors = await Doctor.find();
    cache.set("doctors:all", doctors);
    res.set("X-Cache", "MISS");
    res.status(200).json({ success: true, data: doctors });
  } catch (err) { next(err); }
};

exports.toggleAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: "Doctor not found" });
    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    cache.del("doctors:all");
    res.status(200).json({ success: true, data: doctor });
  } catch (err) { next(err); }
};