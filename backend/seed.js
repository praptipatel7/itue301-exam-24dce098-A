require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/User");
const Doctor = require("./models/Doctor");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: "Dr. Asha Mehta", specialization: "Cardiology", consultationFee: 500, isAvailable: true },
    { name: "Dr. Rohan Shah", specialization: "Dermatology", consultationFee: 700, isAvailable: true },
    { name: "Dr. Neha Patel", specialization: "Pediatrics", consultationFee: 400, isAvailable: false },
  ]);

  // Doctor login account (role set directly, not through register)
  await User.deleteOne({ email: "doctor@medislot.com" });
  await User.create({
    name: "Doctor Login", email: "doctor@medislot.com",
    password: await bcrypt.hash("Doctor@123", 10),
    phone: "9999999999", role: "doctor",
  });

  console.log("Seed done");
  process.exit(0);
})();