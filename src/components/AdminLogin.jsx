import { useState } from "react";
import { adminLogin, adminVerify } from "@/lib/api";

export default function AdminLogin({ onLogin }) {
  const [step, setStep] = useState("email"); // email, otp
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email"); return;
    }
    setLoading(true); setError("");
    try {
      const result = await adminLogin(email.trim().toLowerCase());
      setMessage(result.message || "OTP sent if email is registered.");
      setStep("otp");
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!otp.trim() || otp.trim().length !== 6) { setError("Enter the 6-digit code"); return; }
    setLoading(true); setError("");
    try {
      const result = await adminVerify(email.trim().toLowerCase(), otp.trim());
      if (result.token) onLogin(result.token, email.trim().toLowerCase());
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: 400, margin: "4rem auto", padding: "0 1rem" }}>
      <div className="card" style={{ textAlign: "center" }}>
        <h2 className="card-title">Admin Login</h2>
        <p className="card-sub">PhysioFirst Dashboard</p>

        {step === "email" ? (
          <form onSubmit={handleSendOTP}>
            <div className="form-group" style={{ textAlign: "left" }}>
              <label htmlFor="admin-email">Email Address</label>
              <input id="admin-email" type="email" placeholder="doctor@physiofirst.com" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} autoComplete="email" />
            </div>
            {error && <div className="field-error" style={{ marginBottom: ".75rem" }}>{error}</div>}
            <button type="submit" className="btn-primary" disabled={loading}>{loading ? "Sending..." : "Send Login Code →"}</button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP}>
            {message && <p style={{ fontSize: ".88rem", color: "var(--accent)", marginBottom: "1rem" }}>{message}</p>}
            <div className="form-group" style={{ textAlign: "left" }}>
              <label htmlFor="otp">6-Digit Code</label>
              <input id="otp" type="text" placeholder="123456" value={otp} onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }} inputMode="numeric" maxLength={6} autoComplete="one-time-code" style={{ textAlign: "center", fontSize: "1.5rem", letterSpacing: ".3em" }} />
            </div>
            {error && <div className="field-error" style={{ marginBottom: ".75rem" }}>{error}</div>}
            <button type="submit" className="btn-primary" disabled={loading}>{loading ? "Verifying..." : "Login →"}</button>
            <button type="button" className="btn-ghost" onClick={() => { setStep("email"); setOtp(""); setError(""); }} style={{ width: "100%", marginTop: ".75rem" }}>← Change email</button>
          </form>
        )}
      </div>
    </div>
  );
}
