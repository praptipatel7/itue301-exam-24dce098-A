// Colour map: status -> background colour
const STATUS_COLORS = {
  booked: "#2563eb",           // blue
  "checked-in": "#0d9488",     // teal
  "in-consultation": "#f97316",// orange
  completed: "#16a34a",        // green
  cancelled: "#6b7280",        // grey
};

// Converts "2026-12-10T00:00:00.000Z" -> "10/12/2026"
function formatDate(dateStr) {
  const d = new Date(dateStr);
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const yyyy = d.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  return (
    <div style={{ border: "1px solid #ccc", borderRadius: 8, padding: 16, margin: 12 }}>
      <h3>
        {appointmentNo}{" "}
        {visitType === "video" && (
          <span style={{ background: "#7c3aed", color: "#fff", padding: "2px 8px", borderRadius: 4, fontSize: 12 }}>
            VIDEO
          </span>
        )}
      </h3>
      <p>Doctor: {doctorName}</p>
      <p>Date: {formatDate(date)}</p>
      <p>Time: {timeSlot}</p>
      <p>Visit type: {visitType}</p>
      <p>Fee: ₹{fee}</p>
      <span
        style={{
          background: STATUS_COLORS[status],
          color: "#fff",
          padding: "4px 12px",
          borderRadius: 999,
        }}
      >
        {status}
      </span>

      {status === "booked" && (
        <button onClick={() => onCancel(appointmentNo)} style={{ marginLeft: 12 }}>
          Cancel
        </button>
      )}
    </div>
  );
}