import { useState, useRef, useEffect, useCallback } from "react";

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || "0x4AAAAAACgSvRvZpT5d_Ab5";

export default function PatientForm({ onSubmit }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", problem: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState(null);
  const lastSubmitRef = useRef(0);
  const honeypotRef = useRef(null);
  const turnstileRef = useRef(null);

  // Render Turnstile widget
  useEffect(() => {
    const interval = setInterval(() => {
      if (window.turnstile && turnstileRef.current && !turnstileRef.current.dataset.rendered) {
        turnstileRef.current.dataset.rendered = "true";
        window.turnstile.render(turnstileRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: "light",
          callback: (token) => setTurnstileToken(token),
          "expired-callback": () => setTurnstileToken(null),
        });
        clearInterval(interval);
      }
    }, 200);
    return () => clearInterval(interval);
  }, []);

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2) e.name = "Name required (2+ chars)";
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Valid email required";
    if (!form.phone.trim() || form.phone.replace(/\D/g,"").length < 10) e.phone = "Valid phone required (10+ digits)";
    if (!form.problem.trim() || form.problem.trim().length < 5) e.problem = "Describe your issue (5+ chars)";
    if (!turnstileToken) e.turnstile = "Please verify you're human";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (field) => (e) => {
    let value = e.target.value;
    if (field === "phone") value = value.replace(/[^\d]/g, "");
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: "" }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (honeypotRef.current?.value) return;

    const now = Date.now();
    if (now - lastSubmitRef.current < 3000) return;
    lastSubmitRef.current = now;

    if (validate()) {
      setSubmitting(true);
      onSubmit({ ...form, turnstile_token: turnstileToken });
    }
  };

  return (
    <div className="card">
      <h2 className="card-title">Tell us about yourself</h2>
      <p className="card-sub">We'll use this to confirm your appointment.</p>

      <form onSubmit={handleSubmit}>
        {/* Honeypot */}
        <div style={{ position: "absolute", left: "-9999px", height: 0, overflow: "hidden" }} aria-hidden="true">
          <input ref={honeypotRef} type="text" name="website" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <input id="name" type="text" placeholder="John Doe" value={form.name} onChange={handleChange("name")} maxLength={100} autoComplete="name" />
            {errors.name && <div className="field-error">{errors.name}</div>}
          </div>
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input id="email" type="email" placeholder="john@example.com" value={form.email} onChange={handleChange("email")} maxLength={254} autoComplete="email" />
            {errors.email && <div className="field-error">{errors.email}</div>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone Number *</label>
          <input id="phone" type="tel" placeholder="9876543210" value={form.phone} onChange={handleChange("phone")} inputMode="numeric" maxLength={15} autoComplete="tel" />
          {errors.phone && <div className="field-error">{errors.phone}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="problem">What's bothering you? *</label>
          <textarea id="problem" placeholder="e.g., Lower back pain for 2 weeks, knee stiffness..." value={form.problem} onChange={handleChange("problem")} maxLength={1000} />
          {errors.problem && <div className="field-error">{errors.problem}</div>}
        </div>

        {/* Turnstile */}
        <div ref={turnstileRef} style={{ display: "flex", justifyContent: "center", marginBottom: "1rem" }} />
        {errors.turnstile && <div className="field-error" style={{ textAlign: "center", marginBottom: "1rem" }}>{errors.turnstile}</div>}

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "Please wait..." : "Continue — Pick a Slot →"}
        </button>
      </form>
    </div>
  );
}
