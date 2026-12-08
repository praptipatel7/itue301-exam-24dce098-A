import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;
const SLOTS = ["09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30"];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(SLOTS[0]);
  const [visitType, setVisitType] = useState("in-person");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`${API}/doctors`)
      .then((r) => r.json())
      .then((data) => setDoctors(data.data || []))
      .catch(() => {});
  }, []);

  // Derived during render: no useState for fee
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const fee = selectedDoctor
    ? visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async () => {
    setMessage("");
    try {
      const res = await fetch(`${API}/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });
      const data = await res.json();
      setMessage(res.ok ? `Booked! Appointment No: ${data.data.appointmentNo}` : data.message);
    } catch {
      setMessage("Server error");
    }
  };

  return (
    <div style={{ maxWidth: 360, margin: "30px auto", display: "grid", gap: 10 }}>
      <h2>Book Appointment</h2>

      <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
        <option value="">-- Select doctor --</option>
        {doctors.filter((d) => d.isAvailable).map((d) => (
          <option key={d._id} value={d._id}>
            {d.name} ({d.specialization}) ₹{d.consultationFee}
          </option>
        ))}
      </select>

      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />

      <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
        {SLOTS.map((s) => <option key={s}>{s}</option>)}
      </select>

      <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
        <option value="in-person">in-person</option>
        <option value="video">video</option>
      </select>

      <p><strong>Payable fee: ₹{fee}</strong></p>
      <button onClick={handleSubmit}>Book Appointment</button>
      {message && <p>{message}</p>}
    </div>
  );
}