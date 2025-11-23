// src/pages/AuthScreen.jsx
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import NavBar from "../components/NavBar";

const fields = {
  signup: [
    { id: "name", label: "Full Name" },
    { id: "email", label: "Email Address" },
    { id: "password", label: "Password", type: "password" },
    { id: "phone", label: "Contact Number" },
  ],
  login: [
    { id: "email", label: "Email Address" },
    { id: "password", label: "Password", type: "password" },
  ],
};

export default function AuthScreen() {
  const [params] = useSearchParams();
  const role = params.get("role") || "user";
  const [mode, setMode] = useState("login");

  const title = useMemo(
    () => (role === "admin" ? "Admin Portal" : "User Portal"),
    [role]
  );
  const subtitle =
    role === "admin"
      ? "Manage slot inventory, pricing, amenities, and vehicle analytics."
      : "Book verified parking spots with flexible plans and EV filters.";

  return (
    <>
      <NavBar />
      <main className="relative min-h-screen py-16 px-4 text-white">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/3 w-[400px] h-[400px] bg-brandSky/30 blur-[160px]" />
          <div className="absolute bottom-0 right-0 w-[520px] h-[520px] bg-brandIris/40 blur-[220px]" />
        </div>
        <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-10">
          <section className="rounded-[32px] border border-white/15 bg-white/5 backdrop-blur-2xl p-10 space-y-6 shadow-glow">
            <p className="uppercase text-xs tracking-[0.4em] text-brandSky">
              {role.toUpperCase()} ACCESS
            </p>
            <h1 className="text-4xl font-semibold">{title}</h1>
            <p className="text-white/70">{subtitle}</p>
            <ul className="space-y-4 text-sm text-white/80">
              <li className="flex items-start gap-3">
                <span className="h-2.5 w-2.5 mt-2 rounded-full bg-brandSky" />
                Secure OTP and document verification for every admin account.
              </li>
              <li className="flex items-start gap-3">
                <span className="h-2.5 w-2.5 mt-2 rounded-full bg-brandSky" />
                Pricing logic split by vehicle and duration with live controls.
              </li>
              <li className="flex items-start gap-3">
                <span className="h-2.5 w-2.5 mt-2 rounded-full bg-brandSky" />
                Booking analytics, heatmaps, and EV-only visibility boosts.
              </li>
            </ul>
          </section>

          <section className="rounded-[32px] bg-white p-10 text-brandNight shadow-2xl space-y-6">
            <div className="flex gap-4 bg-brandSand/40 rounded-2xl p-1">
              {["login", "signup"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setMode(tab)}
                  className={`flex-1 py-3 rounded-2xl font-semibold transition-all ${
                    mode === tab
                      ? "bg-brandNight text-white"
                      : "text-brandNight/60"
                  }`}
                >
                  {tab === "login" ? "Login" : "Create Account"}
                </button>
              ))}
            </div>

            <form className="space-y-5">
              {fields[mode].map((field) => (
                <div key={field.id}>
                  <label className="block text-sm font-medium text-brandNight/70 mb-2">
                    {field.label}
                    {role === "admin" && field.id === "email" && (
                      <span className="text-brandIris ml-1">*</span>
                    )}
                  </label>
                  <input
                    type={field.type || "text"}
                    className="w-full border border-brandNight/10 rounded-2xl px-4 py-3 bg-brandSand/30 focus:ring-2 focus:ring-brandIris focus:outline-none"
                    placeholder={field.label}
                  />
                </div>
              ))}

              {role === "admin" && mode === "signup" && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-brandNight/70">
                    Parking Space Documents
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      className="w-full border border-dashed border-brandNight/20 rounded-2xl px-4 py-8 text-sm text-brandNight/60 bg-brandSand/30"
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-xs uppercase tracking-[0.3em] text-brandNight/40 pointer-events-none">
                      Upload PDFs / Images
                    </span>
                  </div>
                </div>
              )}

              <button className="w-full bg-brandSky text-brandNight font-semibold py-3 rounded-2xl hover:bg-brandIris hover:text-white transition-all">
                {mode === "login" ? "Sign In Securely" : "Create Account"}
              </button>
            </form>
          </section>
        </div>
      </main>
    </>
  );
}
