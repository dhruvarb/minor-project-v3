// src/pages/UserDashboard.jsx
import { useState } from "react";
import NavBar from "../components/NavBar";
import FilterPanel from "../components/FilterPanel";
import ParkingCard from "../components/ParkingCard";

const slotsMock = [
  {
    id: 1,
    name: "Metro Plaza Parking",
    location: "MG Road, Bengaluru",
    prices: { hourly: "₹40", daily: "₹250", monthly: "₹3200" },
    available: 12,
    ev: true,
    features: ["Security", "EV Charger", "CCTV"],
  },
  {
    id: 2,
    name: "City Center EV Hub",
    location: "Sector 17, Chandigarh",
    prices: { hourly: "₹60", daily: "₹320", monthly: "₹4500" },
    available: 6,
    ev: true,
    features: ["Covered", "24x7", "Valet"],
  },
  {
    id: 3,
    name: "ParkEase Open Lot",
    location: "HSR Layout, Bengaluru",
    prices: { hourly: "₹30", daily: "₹180", monthly: "₹2400" },
    available: 20,
    ev: false,
    features: ["Security", "Lighting"],
  },
];

const insights = [
  {
    label: "Active reservation",
    value: "EV Hub · 18:00 - 20:00",
    pill: "Slot A12",
  },
  { label: "Credits earned", value: "₹240", pill: "+12% loyalty" },
  { label: "Next reminder", value: "Today · 17:45", pill: "Checkout alert" },
];

export default function UserDashboard() {
  const [filters, setFilters] = useState({
    vehicle: "car",
    duration: "Hourly",
    evOnly: false,
  });
  const filteredSlots = slotsMock.filter((slot) =>
    filters.evOnly ? slot.ev : true
  );

  return (
    <>
      <NavBar />
      <main className="min-h-screen py-12 px-6 text-white">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[300px,1fr] gap-10">
          <FilterPanel filters={filters} onChange={setFilters} />
          <section className="space-y-8">
            <header className="rounded-[32px] border border-white/15 bg-white/5 backdrop-blur-2xl p-6 flex flex-wrap gap-6 justify-between items-center">
              <div>
                <p className="text-xs tracking-[0.3em] uppercase text-brandSky">
                  Explorer
                </p>
                <h1 className="text-3xl font-semibold">Nearby parking slots</h1>
                <p className="text-sm text-white/70">
                  Showing {filters.evOnly ? "EV-ready" : "all"} slots for{" "}
                  {filters.vehicle.replace("-", " ")} ({filters.duration})
                </p>
              </div>
              <div className="flex gap-3">
                <button className="px-4 py-3 rounded-2xl border border-white/20 text-sm font-semibold hover:bg-white/10">
                  Live Map
                </button>
                <button className="px-4 py-3 rounded-2xl bg-brandSky text-brandNight text-sm font-semibold">
                  Sync Calendar
                </button>
              </div>
            </header>

            <div className="grid md:grid-cols-3 gap-4">
              {insights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-3xl bg-white/5 border border-white/10 p-4 backdrop-blur-xl shadow-glow"
                >
                  <p className="text-xs tracking-[0.3em] uppercase text-white/60">
                    {item.label}
                  </p>
                  <p className="text-lg font-semibold mt-3 text-brandSky">
                    {item.value}
                  </p>
                  <span className="inline-flex mt-3 px-3 py-1 rounded-full bg-brandSky/20 text-xs text-brandSky">
                    {item.pill}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {filteredSlots.map((slot) => (
                <ParkingCard key={slot.id} slot={slot} />
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
