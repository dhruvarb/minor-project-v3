// src/components/Navbar.jsx
import { Link, useLocation } from "react-router-dom";
import logo from "../assets/logo.svg";

const links = [
  { to: "/auth?role=user", label: "User Login" },
  { to: "/auth?role=admin", label: "Admin Login" },
  { to: "/user", label: "User Dashboard" },
  { to: "/admin", label: "Admin Dashboard" },
];

export default function Navbar() {
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-20 backdrop-blur-xl bg-brandNight/80 border-b border-white/10">
      <div className="max-w-6xl mx-auto flex items-center justify-between py-4 px-6">
        <Link
          to="/"
          className="flex items-center gap-3 text-2xl font-semibold text-white tracking-tight"
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brandIris to-brandSky shadow-glow">
            <img src={logo} alt="ParkEasy" className="w-6 h-6" />
          </span>
          ParkEasy
        </Link>
        <nav className="flex gap-2 text-sm font-medium">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-4 py-2 rounded-full transition-all border border-transparent ${
                pathname === link.to
                  ? "bg-brandSky text-brandNight font-semibold shadow-lg shadow-brandSky/40"
                  : "text-white/80 hover:text-white hover:border-white/30"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
