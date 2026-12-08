import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppointmentCard from "../components/AppointmentCard";

const API = import.meta.env.VITE_API_URL;

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("All");
  const [type, setType] = useState("All");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API}/appointments/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) { logout(); navigate("/"); return; }
        if (!res.ok) throw new Error("fail");
        const data = await res.json();
        setAppointments(data.data);
      } catch {
        setError("Unable to load your appointments. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleCancel = async (appointmentNo) => {
    const appt = appointments.find((a) => a.appointmentNo === appointmentNo);
    try {
      const res = await fetch(`${API}/appointments/${appt._id}/cancel`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) return alert(data.message);
      setAppointments((prev) => prev.map((a) => (a._id === appt._id ? data.data : a)));
    } catch {
      alert("Cancel failed");
    }
  };

  const filtered = appointments.filter(
    (a) => (status === "All" || a.status === status) && (type === "All" || a.visitType === type)
  );

  if (loading) return <p style={{ padding: 20 }}>Loading appointments…</p>;
  if (error) return <p style={{ padding: 20, color: "red" }}>{error}</p>;

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: 16 }}>
      <h2>My Appointments</h2>
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        {["All", "booked", "checked-in", "in-consultation", "completed", "cancelled"].map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>{" "}
      <select value={type} onChange={(e) => setType(e.target.value)}>
        {["All", "in-person", "video"].map((t) => <option key={t}>{t}</option>)}
      </select>

      {filtered.map((a) => (
        <AppointmentCard
          key={a._id}
          appointmentNo={a.appointmentNo}
          doctorName={a.doctorId?.name}
          date={a.date}
          timeSlot={a.timeSlot}
          visitType={a.visitType}
          status={a.status}
          fee={a.fee}
          onCancel={handleCancel}
        />
      ))}
    </div>
  );
}