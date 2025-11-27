// src/pages/UserDashboard.jsx
import { useState, useEffect } from "react";
import NavBar from "../components/NavBar";
import FilterPanel from "../components/FilterPanel";
import ParkingCard from "../components/ParkingCard";
import MapView from "../components/MapView";
import api from "../services/api";

export default function UserDashboard() {
  const [filters, setFilters] = useState({
    vehicle: "car",
    duration: "Hourly",
    evOnly: false,
  });
  const [slots, setSlots] = useState([]);
  const [viewMode, setViewMode] = useState("list"); // 'list' or 'map'

  useEffect(() => {
    fetchSlots();
  }, [filters]);

  const fetchSlots = async () => {
    try {
      const city = localStorage.getItem('pe_city');
      const params = new URLSearchParams({
        vehicle: filters.vehicle,
        duration: filters.duration,
        evOnly: filters.evOnly,
        ...(city && { city }),
      });
      const response = await api.get(`/user/slots?${params}`);
      setSlots(response.slots);
    } catch (error) {
      console.error("Failed to fetch slots", error);
    }
  };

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
                <button
                  onClick={() => setViewMode(viewMode === "list" ? "map" : "list")}
                  className={`px-4 py-3 rounded-2xl border text-sm font-semibold transition-colors ${viewMode === "map"
                    ? "bg-brandSky text-brandNight border-brandSky"
                    : "border-white/20 hover:bg-white/10"
                    }`}
                >
                  {viewMode === "list" ? "Live Map" : "List View"}
                </button>
              </div>
            </header>

            {viewMode === "map" ? (
              <MapView slots={slots} />
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {slots.length > 0 ? (
                  slots.map((slot) => (
                    <ParkingCard key={slot.id} slot={slot} />
                  ))
                ) : (
                  <p className="col-span-2 text-center text-white/50 py-10">
                    No parking slots found matching your criteria.
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
