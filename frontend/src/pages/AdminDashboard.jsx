// src/pages/AdminDashboard.jsx
import { useState, useEffect } from "react";
import NavBar from "../components/NavBar";
import StatCard from "../components/StatCard";
import FeatureBadge from "../components/FeatureBadge";
import MapPicker from "../components/MapPicker";
import api from "../services/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    vehiclesToday: 0,
    evVehicles: 0,
    avgOccupancy: 0,
    pendingBookings: 0,
  });
  const [vehicleMix, setVehicleMix] = useState([]);
  const [lots, setLots] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLot, setNewLot] = useState({
    name: "",
    address: "",
    city: "Hubli",
    latitude: 12.9716,
    longitude: 77.5946,
    hasEv: false,
    totalCapacity: 0,
    capacityBreakdown: {
      bike: 0,
      car: 0,
      ev_bike: 0,
      ev_car: 0,
      mini_truck: 0,
    },
    amenities: [],
    pricing: [
      { vehicleType: "car", hourly: "", daily: "", monthly: "" },
      { vehicleType: "bike", hourly: "", daily: "", monthly: "" },
      { vehicleType: "ev_car", hourly: "", daily: "", monthly: "" },
      { vehicleType: "ev_bike", hourly: "", daily: "", monthly: "" },
      { vehicleType: "mini_truck", hourly: "", daily: "", monthly: "" },
    ],
  });

  useEffect(() => {
    fetchAnalytics();
    fetchLots();
  }, []);

  const fetchLots = async () => {
    try {
      const response = await api.get("/admin/parking-lots");
      setLots(response.lots);
    } catch (error) {
      console.error("Failed to fetch lots", error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await api.get("/admin/analytics");
      setStats(response.overview);
      setVehicleMix(response.vehicleMix);
    } catch (error) {
      console.error("Failed to fetch analytics", error);
    }
  };

  const handleAddLot = async (e) => {
    e.preventDefault();
    try {
      // Format pricing to numbers
      const formattedPricing = newLot.pricing.map(p => ({
        ...p,
        hourly: Number(p.hourly) || null,
        daily: Number(p.daily) || null,
        monthly: Number(p.monthly) || null,
      }));

      await api.post("/admin/parking-lots", {
        ...newLot,
        pricing: formattedPricing,
        totalCapacity: Number(newLot.totalCapacity),
        capacityBreakdown: Object.fromEntries(
          Object.entries(newLot.capacityBreakdown).map(([k, v]) => [k, Number(v)])
        ),
      });
      setShowAddModal(false);
      alert("Parking lot added successfully!");
      fetchAnalytics(); // Refresh stats
      fetchLots(); // Refresh lots list
    } catch (error) {
      console.error("Failed to add lot", error);
      const message = error.response?.data?.message || "Failed to add parking lot";
      const issues = error.response?.data?.issues
        ? "\n" + error.response.data.issues.map(i => `- ${i.path.join('.')}: ${i.message}`).join("\n")
        : "";
      alert(message + issues);
    }
  };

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
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-4 py-3 rounded-2xl bg-brandSky text-brandNight font-semibold hover:bg-brandSky/90"
                >
                  Add Parking Slot
                </button>
              </div>
            </header>
            <div className="grid md:grid-cols-4 gap-4">
              <StatCard label="Total Vehicles" value={stats.vehiclesToday} />
              <StatCard label="EV Vehicles" value={stats.evVehicles} accent="text-brandSky" />
              <StatCard label="Avg Occupancy" value={`${stats.avgOccupancy}%`} />
              <StatCard label="Pending Bookings" value={stats.pendingBookings} />
            </div>
          </section>

          <section className="grid md:grid-cols-2 gap-8">
            <div className="rounded-[32px] border border-white/15 bg-white/5 p-8 backdrop-blur-xl space-y-6">
              <h2 className="text-xl font-semibold">Vehicle Mix</h2>
              <div className="space-y-4">
                {vehicleMix.length > 0 ? (
                  vehicleMix.map((vehicle) => (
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
                  ))
                ) : (
                  <p className="text-white/50">No vehicle data yet.</p>
                )}
              </div>
            </div>

            {/* Placeholder for future features or list of lots */}
            {/* List of Created Lots */}
            <div className="rounded-[32px] border border-white/15 bg-white/5 p-8 backdrop-blur-xl space-y-6">
              <h2 className="text-xl font-semibold">Your Parking Lots</h2>
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {lots.length > 0 ? (
                  lots.map((lot) => (
                    <div key={lot.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-lg">{lot.name}</h3>
                        <span className="text-xs px-2 py-1 rounded-full bg-brandSky/20 text-brandSky border border-brandSky/20">
                          {lot.city}
                        </span>
                      </div>
                      <p className="text-sm text-white/60 mb-3">{lot.address}</p>
                      <div className="flex flex-wrap gap-2 text-xs text-white/50">
                        <span className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                          Capacity: {lot.total_capacity}
                        </span>
                        {lot.has_ev && (
                          <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                            EV Support
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-white/50">No parking lots created yet.</p>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Add Lot Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-[#1e293b] rounded-3xl p-8 w-full max-w-3xl space-y-6 border border-white/10">
            <h2 className="text-2xl font-bold text-white">Add New Parking Lot</h2>
            <form onSubmit={handleAddLot} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Lot Name"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white"
                    value={newLot.name}
                    onChange={(e) => setNewLot({ ...newLot, name: e.target.value })}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Address"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white"
                    value={newLot.address}
                    onChange={(e) => setNewLot({ ...newLot, address: e.target.value })}
                    required
                  />

                  <div className="flex items-center gap-2 mb-4">
                    <input
                      type="checkbox"
                      checked={newLot.hasEv}
                      onChange={(e) => setNewLot({ ...newLot, hasEv: e.target.checked })}
                      className="rounded border-white/20 bg-white/5 w-5 h-5"
                    />
                    <label className="text-white">Has EV Support</label>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <select
                      className="w-full bg-[#1e293b] border border-white/10 rounded-xl px-4 py-3 text-white appearance-none"
                      value={newLot.city}
                      onChange={(e) => setNewLot({ ...newLot, city: e.target.value })}
                    >
                      <option value="Hubli">Hubli</option>
                      <option value="Dharwad">Dharwad</option>
                    </select>
                    <input
                      type="number"
                      min="0"
                      placeholder="Total Capacity"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white"
                      value={newLot.totalCapacity}
                      onChange={(e) => setNewLot({ ...newLot, totalCapacity: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-3 p-4 rounded-xl bg-white/5 border border-white/10">
                    <h4 className="text-sm font-medium text-white/80">Capacity Breakdown</h4>
                    <div className="grid grid-cols-2 gap-3">
                      {Object.keys(newLot.capacityBreakdown).map((type) => (
                        <div key={type} className="flex flex-col gap-1">
                          <label className="text-xs text-white/50 capitalize">{type.replace('_', ' ')}</label>
                          <input
                            type="number"
                            min="0"
                            className="bg-[#1e293b] border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
                            value={newLot.capacityBreakdown[type]}
                            onChange={(e) => setNewLot({
                              ...newLot,
                              capacityBreakdown: {
                                ...newLot.capacityBreakdown,
                                [type]: e.target.value
                              }
                            })}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-white/70">Location</label>
                  <MapPicker
                    initialPosition={[newLot.latitude, newLot.longitude]}
                    onLocationSelect={(pos) => setNewLot({ ...newLot, latitude: pos.lat, longitude: pos.lng })}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Pricing</h3>
                {newLot.pricing.map((price, idx) => (
                  <div key={idx} className="grid grid-cols-4 gap-4 items-center">
                    <span className="text-white capitalize">{price.vehicleType}</span>
                    <input
                      type="number"
                      min="0"
                      placeholder="Hourly ₹"
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm"
                      value={price.hourly}
                      onChange={(e) => {
                        const newPricing = [...newLot.pricing];
                        newPricing[idx].hourly = e.target.value;
                        setNewLot({ ...newLot, pricing: newPricing });
                      }}
                    />
                    <input
                      type="number"
                      min="0"
                      placeholder="Daily ₹"
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm"
                      value={price.daily}
                      onChange={(e) => {
                        const newPricing = [...newLot.pricing];
                        newPricing[idx].daily = e.target.value;
                        setNewLot({ ...newLot, pricing: newPricing });
                      }}
                    />
                    <input
                      type="number"
                      min="0"
                      placeholder="Monthly ₹"
                      className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm"
                      value={price.monthly}
                      onChange={(e) => {
                        const newPricing = [...newLot.pricing];
                        newPricing[idx].monthly = e.target.value;
                        setNewLot({ ...newLot, pricing: newPricing });
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-6 py-2 rounded-xl text-white hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-brandSky text-brandNight font-bold hover:bg-brandSky/90"
                >
                  Create Lot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
