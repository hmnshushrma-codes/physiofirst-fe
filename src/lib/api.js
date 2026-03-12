const API_BASE = import.meta.env.VITE_API_URL || "";
const USE_MOCK = !API_BASE;

// ===========================
// MOCK DATA (until backend is connected)
// ===========================

function generateMockSlots() {
  const slots = {};
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];
    const dayOfWeek = d.getDay();
    if (dayOfWeek === 0) continue;

    const daySlots = [];
    for (let h = 9; h < 18; h++) {
      if (h >= 13 && h < 14) continue;
      if (i === 0 && h <= new Date().getHours()) continue;

      const timeStr = `${h.toString().padStart(2, "0")}:00`;
      const display = h < 12 ? `${h}:00 AM` : h === 12 ? "12:00 PM" : `${h - 12}:00 PM`;
      daySlots.push({ time: timeStr, display, available: Math.random() > 0.25 });
    }

    if (daySlots.length > 0) {
      slots[dateStr] = {
        date: dateStr,
        day: days[dayOfWeek],
        display: `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`,
        slots: daySlots,
      };
    }
  }
  return slots;
}

function formatDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function formatTime(timeStr) {
  const h = parseInt(timeStr.split(":")[0]);
  if (h < 12) return `${h}:00 AM`;
  if (h === 12) return "12:00 PM";
  return `${h - 12}:00 PM`;
}

// ===========================
// API FUNCTIONS
// ===========================

export async function getSlots() {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 600));
    return { slots: generateMockSlots() };
  }
  const res = await fetch(`${API_BASE}/api/slots`);
  if (!res.ok) throw new Error("Failed to fetch slots");
  return res.json();
}

export async function bookAppointment(data) {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 800));
    return {
      success: true,
      message: "Appointment booked! (Demo mode — backend not connected yet)",
      appointment: {
        id: Math.floor(Math.random() * 9000) + 1000,
        date: formatDate(data.date),
        time: formatTime(data.time),
        patient: data.name,
      },
    };
  }
  const res = await fetch(`${API_BASE}/api/book`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "Booking failed");
  return result;
}

export async function getAppointments(email) {
  if (USE_MOCK) return { appointments: [] };
  const res = await fetch(`${API_BASE}/api/appointments?email=${encodeURIComponent(email)}`);
  if (!res.ok) throw new Error("Failed to fetch appointments");
  return res.json();
}

export async function cancelAppointment(id, email) {
  if (USE_MOCK) return { success: true, message: "Cancelled" };
  const res = await fetch(`${API_BASE}/api/cancel`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, email }),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "Cancel failed");
  return result;
}
