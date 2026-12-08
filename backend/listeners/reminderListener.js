const appointmentEvents = require("../events/appointmentEvents");
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

appointmentEvents.on("appointment-booked", async (data) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} - ${data.appointmentNo}`);
    await delay(2000);
    console.log(`[REMINDER] done ${new Date().toISOString()} - ${data.appointmentNo}, ${data.doctorName}, ${data.date}, ${data.timeSlot}`);
  } catch (err) {
    console.error("[REMINDER] failed:", err.message);
  }
});