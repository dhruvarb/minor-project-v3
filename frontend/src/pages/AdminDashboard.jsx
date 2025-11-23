// src/pages/AdminDashboard.jsx
import NavBar from "../components/NavBar";
import StatCard from "../components/StatCard";
import FeatureBadge from "../components/FeatureBadge";

const stats = [
  { label: "Total Vehicles", value: "128" },
  { label: "EV Vehicles", value: "42", accent: "text-brandSky" },
  { label: "Avg Occupancy", value: "78%" },
  { label: "Pending Bookings", value: "6" },
];

const vehicleMix = [
  { type: "Car", count: 58 },
  { type: "Bike", count: 30 },
  { type: "EV Car", count: 18 },
  { type: "EV Bike", count: 12 },
  { type: "Mini Bus", count: 10 },
];

export default function AdminDashboard() {
  return (
    <>
      <NavBar />
      <main className="min-h-screen py-12 px-6 text-white">
        <div className="max-w-6xl mx-auto space-y-10">
          <section className="rounded-[36px] border border-white/15 bg-white/5 backdrop-blur-2xl p-10 shadow-glow">
            <header className="flex justify-between items-center mb-8 flex-wrap gap-4">
              <div>
                <p className="text-xs tracking-[0.3em] uppercase text-brandSky">
                  Overview
                </p>
                <h1 className="text-4xl font-semibold">Admin Control Center</h1>
              </div>
              <div className="flex gap-3">
                <button className="px-4 py-3 rounded-2xl border border-white/20 font-semibold">
                  Download Report
                </button>
                <button className="px-4 py-3 rounded-2xl bg-brandSky text-brandNight font-semibold">
                  Add Parking Slot
                </button>
              </div>
            </header>
            <div className="grid md:grid-cols-4 gap-4">
              {stats.map((stat) => (
                <StatCard key={stat.label} {...stat} />
              ))}
            </div>
          </section>

          <section className="grid md:grid-cols-2 gap-8">
            <div className="rounded-[32px] border border-white/15 bg-white/5 p-8 backdrop-blur-xl space-y-6">
              <h2 className="text-xl font-semibold">Vehicle Mix</h2>
              <div className="space-y-4">
                {vehicleMix.map((vehicle) => (
                  <div
                    key={vehicle.type}
                    className="flex items-center justify-between text-sm text-white/80"
                  >
                    <div className="flex items-center gap-3">
                      <span className="h-2 w-2 rounded-full bg-brandSky" />
                      {vehicle.type}
                    </div>
                    <span className="text-brandSky font-semibold">
                      {vehicle.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[32px] border border-white/15 bg-white/5 p-8 backdrop-blur-xl space-y-4">
              <h2 className="text-xl font-semibold">Price Configuration</h2>
              {["Bike", "Car", "EV Bike", "EV Car", "Mini Bus"].map((type) => (
                <div key={type} className="flex items-center gap-3">
                  <span className="w-24 text-sm text-white/70">{type}</span>
                  <input
                    type="text"
                    defaultValue="₹40/hr • ₹250/day • ₹3200/month"
                    className="flex-1 bg-white/10 border border-white/20 rounded-2xl px-3 py-2 text-sm text-white placeholder-white/40 focus:ring-2 focus:ring-brandIris"
                  />
                </div>
              ))}
              <button className="w-full bg-brandSky text-brandNight py-3 rounded-2xl font-semibold">
                Save Pricing
              </button>
            </div>
          </section>

          <section className="rounded-[32px] border border-white/15 bg-white/5 p-8 backdrop-blur-2xl space-y-4">
            <header className="flex justify-between flex-wrap gap-4 items-center">
              <div>
                <h2 className="text-xl font-semibold">Parking Features</h2>
                <p className="text-sm text-white/70">
                  Highlight amenities for better visibility.
                </p>
              </div>
              <button className="px-4 py-2 border border-white/20 rounded-2xl text-sm font-semibold">
                Add Feature
              </button>
            </header>
            <div className="flex flex-wrap gap-3">
              {[
                "Security guard",
                "CCTV",
                "Shadow/Canopy",
                "Valet",
                "EV Fast Charger",
              ].map((feature) => (
                <FeatureBadge key={feature} label={feature} />
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
