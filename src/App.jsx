import { useState, useEffect } from "react";
import PatientForm from "./components/PatientForm";
import SlotPicker from "./components/SlotPicker";
import Confirmation from "./components/Confirmation";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import Nav from "./components/Nav";
import Footer from "./components/Footer";

const STEPS = ["details", "slots", "confirmed"];

export default function App() {
  const [step, setStep] = useState("details");
  const [patient, setPatient] = useState(null);
  const [booking, setBooking] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminToken, setAdminToken] = useState(null);
  const [adminEmail, setAdminEmail] = useState(null);

  // Check if /admin route
  useEffect(() => {
    if (window.location.pathname === "/admin") setIsAdmin(true);

    const handlePop = () => setIsAdmin(window.location.pathname === "/admin");
    window.addEventListener("popstate", handlePop);
    return () => window.removeEventListener("popstate", handlePop);
  }, []);

  // Check saved admin session
  useEffect(() => {
    const saved = sessionStorage.getItem("admin_token");
    const savedEmail = sessionStorage.getItem("admin_email");
    if (saved && savedEmail && isAdmin) {
      setAdminToken(saved);
      setAdminEmail(savedEmail);
    }
  }, [isAdmin]);

  const handleAdminLogin = (token, email) => {
    setAdminToken(token);
    setAdminEmail(email);
    sessionStorage.setItem("admin_token", token);
    sessionStorage.setItem("admin_email", email);
  };

  const handleAdminLogout = () => {
    setAdminToken(null);
    setAdminEmail(null);
    sessionStorage.removeItem("admin_token");
    sessionStorage.removeItem("admin_email");
  };

  const handlePatientSubmit = (data) => { setPatient(data); setStep("slots"); };
  const handleBooked = (result) => { setBooking(result); setStep("confirmed"); };
  const handleReset = () => { setPatient(null); setBooking(null); setStep("details"); };

  // Admin view
  if (isAdmin) {
    return (
      <>
        <Nav isAdmin onLogout={adminToken ? handleAdminLogout : null} />
        <main className="container">
          {!adminToken ? (
            <AdminLogin onLogin={handleAdminLogin} />
          ) : (
            <AdminDashboard token={adminToken} email={adminEmail} onLogout={handleAdminLogout} />
          )}
        </main>
        <Footer />
      </>
    );
  }

  // Patient view
  const stepIndex = STEPS.indexOf(step);

  return (
    <>
      <Nav />
      <main className="container">
        <section className="hero">
          <div className="hero-badge"><span className="hero-dot" /> Online Booking</div>
          <h1>Book your <em>physio session</em> in under a minute.</h1>
          <p>Pick a time that works, tell us what hurts, and we'll handle the rest.</p>
        </section>
        <div className="steps-bar">
          {STEPS.map((s, i) => <div key={s} className={`step-dot ${i === stepIndex ? "active" : ""} ${i < stepIndex ? "done" : ""}`} />)}
        </div>
        {step === "details" && <PatientForm onSubmit={handlePatientSubmit} />}
        {step === "slots" && <SlotPicker patient={patient} onBooked={handleBooked} onBack={() => setStep("details")} />}
        {step === "confirmed" && <Confirmation booking={booking} onReset={handleReset} />}
      </main>
      <Footer />
    </>
  );
}
