import { useState, useEffect } from "react";
import { getSlots, bookAppointment } from "@/lib/api";

export default function SlotPicker({ patient, onBooked, onBack }) {
  const [slotsData, setSlotsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null); // { date, time }
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    setLoading(true);
    getSlots()
      .then((data) => setSlotsData(data.slots))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleBook = async () => {
    if (!selected) return;
    setBooking(true);
    setError("");

    try {
      const result = await bookAppointment({
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        problem: patient.problem,
        date: selected.date,
        time: selected.time,
      });
      onBooked(result);
    } catch (err) {
      setError(err.message);
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="loading">
          <div className="spinner" />
          <p>Loading available slots...</p>
        </div>
      </div>
    );
  }

  const days = slotsData ? Object.values(slotsData) : [];

  return (
    <div className="card">
      <h2 className="card-title">Pick a time slot</h2>
      <p className="card-sub">Showing available slots for the next 7 days. Tap to select.</p>

      {error && (
        <div style={{ background: "var(--red-bg)", color: "var(--red)", padding: ".75rem 1rem", borderRadius: "var(--radius-sm)", marginBottom: "1rem", fontSize: ".88rem" }}>
          {error}
        </div>
      )}

      {days.length === 0 ? (
        <p style={{ textAlign: "center", color: "var(--text-muted)", padding: "2rem 0" }}>No slots available this week. Please try again later.</p>
      ) : (
        <>
          {days.map((day) => (
            <div key={day.date} className="day-section">
              <div className="day-header">
                <span className="day-name">{day.day}</span>
                <span>{day.display}</span>
              </div>
              <div className="slots-grid">
                {day.slots.map((slot) => (
                  <button
                    key={`${day.date}-${slot.time}`}
                    className={`slot-btn ${!slot.available ? "unavailable" : ""} ${selected?.date === day.date && selected?.time === slot.time ? "selected" : ""}`}
                    disabled={!slot.available}
                    onClick={() => slot.available && setSelected({ date: day.date, time: slot.time, display: slot.display, dayDisplay: day.display })}
                  >
                    {slot.display}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </>
      )}

      {selected && (
        <div style={{ background: "var(--accent-bg)", border: "1px solid var(--accent-border)", borderRadius: "var(--radius-sm)", padding: "1rem 1.25rem", margin: "1.5rem 0", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: ".75rem" }}>
          <div>
            <div style={{ fontSize: ".75rem", color: "var(--accent)", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".05em" }}>Selected</div>
            <div style={{ fontWeight: 600 }}>{selected.dayDisplay} at {selected.display}</div>
          </div>
          <button className="btn-primary" onClick={handleBook} disabled={booking} style={{ width: "auto" }}>
            {booking ? "Booking..." : "Confirm Appointment →"}
          </button>
        </div>
      )}

      <div style={{ marginTop: "1rem" }}>
        <button className="btn-ghost" onClick={onBack}>← Back to details</button>
      </div>
    </div>
  );
}
