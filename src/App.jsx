import { useState } from "react";
import PatientForm from "./components/PatientForm";
import SlotPicker from "./components/SlotPicker";
import Confirmation from "./components/Confirmation";
import Nav from "./components/Nav";
import Footer from "./components/Footer";

const STEPS = ["details", "slots", "confirmed"];

export default function App() {
  const [step, setStep] = useState("details");
  const [patient, setPatient] = useState(null);
  const [booking, setBooking] = useState(null);

  const handlePatientSubmit = (data) => {
    setPatient(data);
    setStep("slots");
  };

  const handleBooked = (result) => {
    setBooking(result);
    setStep("confirmed");
  };

  const handleReset = () => {
    setPatient(null);
    setBooking(null);
    setStep("details");
  };

  const stepIndex = STEPS.indexOf(step);

  return (
    <>
      <Nav />
      <main className="container">
        <section className="hero">
          <div className="hero-badge"><span className="hero-dot" /> Online Booking</div>
          <h1>Book your <em>physio session</em> in under a minute.</h1>
          <p>Pick a time that works, tell us what hurts, and we'll handle the rest. No calls needed.</p>
        </section>

        <div className="steps-bar">
          {STEPS.map((s, i) => (
            <div key={s} className={`step-dot ${i === stepIndex ? "active" : ""} ${i < stepIndex ? "done" : ""}`} />
          ))}
        </div>

        {step === "details" && <PatientForm onSubmit={handlePatientSubmit} />}
        {step === "slots" && <SlotPicker patient={patient} onBooked={handleBooked} onBack={() => setStep("details")} />}
        {step === "confirmed" && <Confirmation booking={booking} onReset={handleReset} />}
      </main>
      <Footer />
    </>
  );
}
