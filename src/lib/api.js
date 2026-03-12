const API_BASE = import.meta.env.VITE_API_URL || "";
const USE_MOCK = !API_BASE;

// ===========================
// LOCATION CAPTURE
// ===========================

let cachedLocation = null;

export async function getLocation() {
  if (cachedLocation) return cachedLocation;
  try {
    const res = await fetch("https://ipapi.co/json/");
    const d = await res.json();
    if (d && !d.error) {
      cachedLocation = { city: d.city || "", region: d.region || "", country: d.country_name || "", timezone: d.timezone || "" };
    }
  } catch { /* ignore */ }
  return cachedLocation || {};
}

// ===========================
// MOCK DATA
// ===========================

function generateMockSlots() {
  const slots = {};
  const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];
    if (d.getDay() === 0) continue;
    const daySlots = [];
    for (let h = 9; h < 18; h++) {
      if (h >= 13 && h < 14) continue;
      if (i === 0 && h <= new Date().getHours()) continue;
      const timeStr = `${h.toString().padStart(2,"0")}:00`;
      const display = h < 12 ? `${h}:00 AM` : h === 12 ? "12:00 PM" : `${h-12}:00 PM`;
      daySlots.push({ time: timeStr, display, available: Math.random() > 0.25 });
    }
    if (daySlots.length > 0) slots[dateStr] = { date: dateStr, day: days[d.getDay()], display: `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`, slots: daySlots };
  }
  return slots;
}

// ===========================
// PATIENT API
// ===========================

export async function getSlots() {
  if (USE_MOCK) { await new Promise(r => setTimeout(r, 600)); return { slots: generateMockSlots() }; }
  const res = await fetch(`${API_BASE}/api/slots`);
  if (!res.ok) throw new Error("Failed to fetch slots");
  return res.json();
}

export async function bookAppointment(data) {
  if (USE_MOCK) {
    await new Promise(r => setTimeout(r, 800));
    const h = parseInt(data.time); const fmtDate = (d) => { const x = new Date(d+"T00:00:00"); return `${x.getDate()} ${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][x.getMonth()]} ${x.getFullYear()}`; };
    return { success: true, message: "Booked! (Demo)", appointment: { id: Math.floor(Math.random()*9000)+1000, date: fmtDate(data.date), time: h<12?`${h}:00 AM`:h===12?"12:00 PM":`${h-12}:00 PM`, patient: data.name } };
  }

  // Get location + device info
  const location = await getLocation();
  const ua = navigator.userAgent;
  const deviceType = /Mobile|Android|iPhone/i.test(ua) ? "mobile" : "desktop";
  let browser = "Other";
  if (/Edg/i.test(ua)) browser = "Edge"; else if (/Chrome/i.test(ua)) browser = "Chrome"; else if (/Safari/i.test(ua)) browser = "Safari"; else if (/Firefox/i.test(ua)) browser = "Firefox";

  const res = await fetch(`${API_BASE}/api/book`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, location, device_type: deviceType, browser }),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "Booking failed");
  return result;
}

export async function getAppointments(email) {
  if (USE_MOCK) return { appointments: [] };
  const res = await fetch(`${API_BASE}/api/appointments?email=${encodeURIComponent(email)}`);
  if (!res.ok) throw new Error("Failed"); return res.json();
}

export async function cancelAppointment(id, email) {
  if (USE_MOCK) return { success: true };
  const res = await fetch(`${API_BASE}/api/cancel`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, email }) });
  const result = await res.json(); if (!res.ok) throw new Error(result.error); return result;
}

// ===========================
// ADMIN API
// ===========================

export async function adminLogin(email) {
  const res = await fetch(`${API_BASE}/api/admin/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
  return res.json();
}

export async function adminVerify(email, otp) {
  const res = await fetch(`${API_BASE}/api/admin/verify`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, otp }) });
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "Verification failed");
  return result;
}

export async function adminGetAppointments(token, params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/api/admin/appointments?${query}`, { headers: { Authorization: `Bearer ${token}` } });
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || "Failed");
  return result;
}

export async function adminLogout(token) {
  await fetch(`${API_BASE}/api/admin/logout`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
}
