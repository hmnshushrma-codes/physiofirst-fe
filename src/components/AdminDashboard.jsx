import { useState, useEffect, useCallback } from "react";
import { adminGetAppointments, adminLogout } from "@/lib/api";

export default function AdminDashboard({ token, email, onLogout }) {
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [filter, setFilter] = useState("today");
  const [search, setSearch] = useState("");
  const [phoneSearch, setPhoneSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const params = { filter, page, limit: 50 };
      if (search.trim()) params.search = search.trim();
      if (phoneSearch.trim()) params.phone = phoneSearch.trim();
      if (dateFrom) params.from = dateFrom;
      if (dateTo) params.to = dateTo;

      const result = await adminGetAppointments(token, params);
      setAppointments(result.appointments || []);
      setStats(result.stats || null);
      setPagination(result.pagination || null);
    } catch (err) {
      if (err.message.includes("expired") || err.message.includes("Authentication")) { onLogout(); return; }
      setError(err.message);
    } finally { setLoading(false); }
  }, [token, filter, search, phoneSearch, dateFrom, dateTo, page, onLogout]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleLogout = async () => {
    await adminLogout(token);
    onLogout();
  };

  const clearFilters = () => { setSearch(""); setPhoneSearch(""); setDateFrom(""); setDateTo(""); setFilter("today"); setPage(1); };

  return (
    <div style={{ padding: "2rem 0" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h1 style={{ fontFamily: "var(--serif)", fontSize: "1.75rem", fontWeight: 500 }}>Dashboard</h1>
          <p style={{ fontSize: ".85rem", color: "var(--text-muted)" }}>{email}</p>
        </div>
        <button className="btn-ghost" onClick={handleLogout} style={{ fontSize: ".82rem" }}>Logout</button>
      </div>

      {/* Stats */}
      {stats && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
          {[
            { label: "Today", value: stats.today_count || 0, color: "var(--accent)" },
            { label: "Upcoming", value: stats.upcoming_count || 0, color: "#3b82f6" },
            { label: "Total", value: stats.total || 0, color: "var(--text)" },
            { label: "Cancelled", value: stats.cancelled_count || 0, color: "var(--red)" },
          ].map((s) => (
            <div key={s.label} className="card" style={{ textAlign: "center", padding: "1.25rem", marginBottom: 0 }}>
              <div style={{ fontSize: "1.75rem", fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: ".75rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: ".05em" }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="card" style={{ marginBottom: "1.5rem", padding: "1.25rem" }}>
        <div style={{ display: "flex", gap: ".5rem", marginBottom: "1rem", flexWrap: "wrap" }}>
          {["today", "upcoming", "past", "all"].map((f) => (
            <button key={f} onClick={() => { setFilter(f); setPage(1); }} className={filter === f ? "btn-primary" : "btn-ghost"} style={{ padding: ".4rem 1rem", fontSize: ".82rem", width: "auto" }}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr auto", gap: ".75rem", alignItems: "end" }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label style={{ fontSize: ".7rem" }}>Search Name</label>
            <input type="text" placeholder="Patient name..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ padding: ".6rem .75rem", fontSize: ".85rem" }} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label style={{ fontSize: ".7rem" }}>Phone</label>
            <input type="text" placeholder="Phone..." value={phoneSearch} onChange={(e) => setPhoneSearch(e.target.value.replace(/\D/g, ""))} inputMode="numeric" style={{ padding: ".6rem .75rem", fontSize: ".85rem" }} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label style={{ fontSize: ".7rem" }}>From</label>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} style={{ padding: ".6rem .75rem", fontSize: ".85rem" }} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label style={{ fontSize: ".7rem" }}>To</label>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} style={{ padding: ".6rem .75rem", fontSize: ".85rem" }} />
          </div>
          <button className="btn-ghost" onClick={clearFilters} style={{ padding: ".6rem 1rem", fontSize: ".82rem", whiteSpace: "nowrap" }}>Clear</button>
        </div>
      </div>

      {/* Error */}
      {error && <div style={{ background: "var(--red-bg)", color: "var(--red)", padding: ".75rem 1rem", borderRadius: "var(--radius-sm)", marginBottom: "1rem", fontSize: ".88rem" }}>{error}</div>}

      {/* Table */}
      {loading ? (
        <div className="loading"><div className="spinner" /><p>Loading...</p></div>
      ) : appointments.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>No appointments found.</div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: ".85rem" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border)" }}>
                {["#", "Patient", "Phone", "Date", "Time", "Problem", "Status", "Location"].map((h) => (
                  <th key={h} style={{ padding: ".75rem .5rem", textAlign: "left", fontWeight: 600, fontSize: ".75rem", textTransform: "uppercase", letterSpacing: ".05em", color: "var(--text-muted)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.id} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: ".75rem .5rem", color: "var(--text-muted)", fontSize: ".78rem" }}>PF-{String(a.id).padStart(4, "0")}</td>
                  <td style={{ padding: ".75rem .5rem" }}>
                    <div style={{ fontWeight: 500 }}>{a.patient_name}</div>
                    <div style={{ fontSize: ".75rem", color: "var(--text-muted)" }}>{a.patient_email}</div>
                  </td>
                  <td style={{ padding: ".75rem .5rem" }}>{a.patient_phone}</td>
                  <td style={{ padding: ".75rem .5rem", fontWeight: 500 }}>{a.appointment_date}</td>
                  <td style={{ padding: ".75rem .5rem" }}>{a.appointment_time}</td>
                  <td style={{ padding: ".75rem .5rem", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={a.problem}>{a.problem}</td>
                  <td style={{ padding: ".75rem .5rem" }}>
                    <span style={{ padding: ".2rem .6rem", borderRadius: "100px", fontSize: ".72rem", fontWeight: 600, background: a.status === "confirmed" ? "var(--green-bg)" : "var(--red-bg)", color: a.status === "confirmed" ? "var(--green)" : "var(--red)" }}>
                      {a.status}
                    </span>
                  </td>
                  <td style={{ padding: ".75rem .5rem", fontSize: ".78rem", color: "var(--text-muted)" }}>
                    {[a.patient_city, a.patient_country].filter(Boolean).join(", ") || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", gap: ".5rem", marginTop: "1.5rem" }}>
          <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} style={{ padding: ".4rem 1rem", fontSize: ".82rem" }}>← Prev</button>
          <span style={{ padding: ".4rem 1rem", fontSize: ".85rem", color: "var(--text-muted)" }}>Page {page} of {pagination.pages}</span>
          <button className="btn-ghost" disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)} style={{ padding: ".4rem 1rem", fontSize: ".82rem" }}>Next →</button>
        </div>
      )}
    </div>
  );
}
