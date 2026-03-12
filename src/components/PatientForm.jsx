import { useState } from "react";

export default function PatientForm({ onSubmit }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", problem: "" });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Valid email is required";
    if (!form.phone.trim() || form.phone.replace(/\D/g, "").length < 10) e.phone = "Valid phone number is required";
    if (!form.problem.trim()) e.problem = "Please describe your issue";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (field) => (e) => {
    let value = e.target.value;
    // Phone: digits only
    if (field === "phone") value = value.replace(/[^\d]/g, "");
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: "" }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) onSubmit(form);
  };

  return (
    <div className="card">
      <h2 className="card-title">Tell us about yourself</h2>
      <p className="card-sub">We'll use this to confirm your appointment.</p>

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <input id="name" type="text" placeholder="John Doe" value={form.name} onChange={handleChange("name")} autoComplete="name" />
            {errors.name && <div className="field-error">{errors.name}</div>}
          </div>
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input id="email" type="email" placeholder="john@example.com" value={form.email} onChange={handleChange("email")} autoComplete="email" />
            {errors.email && <div className="field-error">{errors.email}</div>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone Number *</label>
          <input id="phone" type="tel" placeholder="9876543210" value={form.phone} onChange={handleChange("phone")} inputMode="numeric" autoComplete="tel" />
          {errors.phone && <div className="field-error">{errors.phone}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="problem">What's bothering you? *</label>
          <textarea id="problem" placeholder="e.g., Lower back pain for 2 weeks, knee stiffness after running, neck pain from desk work..." value={form.problem} onChange={handleChange("problem")} />
          {errors.problem && <div className="field-error">{errors.problem}</div>}
        </div>

        <button type="submit" className="btn-primary">Continue — Pick a Slot →</button>
      </form>
    </div>
  );
}
