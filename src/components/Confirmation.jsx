export default function Confirmation({ booking, onReset }) {
  const appt = booking?.appointment;

  return (
    <div className="card success-card">
      <div className="success-icon">✓</div>
      <h2>Appointment Confirmed!</h2>
      <p>We've sent a confirmation email with all the details.</p>

      {appt && (
        <div className="success-details">
          <p><strong>Patient:</strong> {appt.patient}</p>
          <p><strong>Date:</strong> {appt.date}</p>
          <p><strong>Time:</strong> {appt.time}</p>
          <p><strong>Ref #:</strong> PF-{String(appt.id).padStart(4, "0")}</p>
        </div>
      )}

      <p style={{ fontSize: ".88rem", color: "var(--text-mid)", margin: "1rem 0" }}>
        Please arrive 10 minutes before your appointment. Bring any previous reports if available.
      </p>

      <button className="btn-ghost" onClick={onReset} style={{ marginTop: "1rem" }}>
        Book Another Appointment
      </button>
    </div>
  );
}
