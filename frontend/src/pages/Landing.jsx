// src/pages/Landing.jsx
import { Link } from "react-router-dom";
import NavBar from "../components/NavBar";

const highlights = [
  {
    title: "Verified Admins",
    text: "Every partner lot passes KYC and facility audits with live moderation.",
  },
  {
    title: "EV Priority",
    text: "EV-ready lots get elevated map styles plus dedicated filters.",
  },
  {
    title: "Smart Pricing",
    text: "Hourly, daily, monthly plans tuned per vehicle class and demand.",
  },
];

export default function Landing() {
  return (
    <>
      <NavBar />
      <main className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 right-0 w-[500px] h-[500px] bg-brandIris/40 blur-[160px]" />
          <div className="absolute top-1/3 -left-32 w-[420px] h-[420px] bg-brandSky/30 blur-[200px]" />
        </div>

        <section className="relative max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 px-6 py-16 items-center text-white">
          <div className="space-y-8">
            <span className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/10 text-brandSky font-semibold tracking-wide">
              ParkEasy · Intelligent Parking OS
            </span>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              Book futuristic parking experiences with live EV insights.
            </h1>
            <p className="text-lg text-white/80 max-w-xl">
              Scan nearby verified lots, compare pricing tiers across bike, car,
              EV, and mini bus segments, then reserve frictionlessly with
              granular time slots.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/auth?role=user"
                className="px-8 py-3 rounded-2xl bg-brandSky text-brandNight font-semibold shadow-lg shadow-brandSky/40"
              >
                Get Started
              </Link>
              <Link
                to="/auth?role=admin"
                className="px-8 py-3 rounded-2xl border border-white/40 text-white font-semibold hover:bg-white/10"
              >
                Partner as Admin
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 rounded-[40px] bg-gradient-to-br from-white/20 to-white/5 blur-3xl" />
            <div className="relative bg-brandNight/40 border border-white/20 rounded-[36px] p-8 text-white space-y-8 backdrop-blur-xl shadow-glow">
              <header className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/70">Next booking</p>
                  <h3 className="text-2xl font-semibold">City Center EV Hub</h3>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-brandSky/30 text-brandSky">
                  EV
                </span>
              </header>
              <div className="grid grid-cols-3 gap-4">
                {["EV Car", "Bike", "Mini Bus"].map((type) => (
                  <div
                    key={type}
                    className="rounded-2xl bg-white/5 border border-white/10 py-4 text-center"
                  >
                    <p className="text-[11px] uppercase tracking-[0.3em] text-white/50">
                      {type}
                    </p>
                    <p className="text-xl font-semibold text-brandSky mt-2">
                      Available
                    </p>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2">
                <p className="text-sm text-white/60">Live stats</p>
                <div className="flex justify-between text-sm">
                  <span>Avg occupancy</span>
                  <span className="text-brandSky font-semibold">72%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>EV ready lots</span>
                  <span className="text-brandSky font-semibold">34</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Verified admins</span>
                  <span className="text-brandSky font-semibold">112</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="relative max-w-6xl mx-auto grid md:grid-cols-3 gap-6 px-6 pb-16">
          {highlights.map((item) => (
            <article
              key={item.title}
              className="rounded-3xl p-6 bg-white/5 border border-white/15 backdrop-blur-xl text-white shadow-glow"
            >
              <p className="text-xs tracking-[0.3em] uppercase text-brandSky mb-4">
                {item.title}
              </p>
              <p className="text-sm text-white/80">{item.text}</p>
            </article>
          ))}
        </section>
      </main>
    </>
  );
}
