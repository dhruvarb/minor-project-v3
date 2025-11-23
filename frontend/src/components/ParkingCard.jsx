// src/components/ParkingCard.jsx
import FeatureBadge from "./FeatureBadge";

export default function ParkingCard({ slot }) {
  return (
    <div className="rounded-3xl overflow-hidden bg-white/5 backdrop-blur border border-white/10 shadow-glow flex flex-col">
      <div
        className={`h-36 bg-gradient-to-r ${
          slot.ev
            ? "from-brandSky via-brandIris to-brandIndigo"
            : "from-brandSand via-white to-brandSky/40"
        }`}
      />
      <div className="p-6 flex flex-col gap-4 flex-grow text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold">{slot.name}</h3>
            <p className="text-sm text-white/70">{slot.location}</p>
          </div>
          {slot.ev && (
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/25 text-brandNight">
              EV Ready
            </span>
          )}
        </div>
        <div className="flex gap-4 text-sm items-center">
          <span className="text-2xl font-semibold text-brandSky">
            {slot.prices.hourly}
          </span>
          <span className="text-white/60">
            per hour • {slot.available} slots open
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {slot.features.map((feature) => (
            <FeatureBadge key={feature} label={feature} />
          ))}
        </div>
        <button className="mt-auto w-full bg-brandSky text-brandNight font-semibold py-3 rounded-2xl hover:bg-white transition-all">
          Book Slot
        </button>
      </div>
    </div>
  );
}
