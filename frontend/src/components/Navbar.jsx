import { NavLink, Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useEngineHealth } from "../lib/engine";

const STATUS = {
  checking: { dot: "bg-bone-mute", text: "engine: checking" },
  up: { dot: "bg-phos", text: "engine up, model loaded" },
  nomodel: { dot: "bg-amber", text: "engine up, no model" },
  down: { dot: "bg-blood", text: "engine unreachable" },
};

const links = [
  { to: "/scan", label: "scan" },
  { to: "/report", label: "report" },
];

export default function Navbar() {
  const health = useEngineHealth();
  const s = STATUS[health.state];

  return (
    <header className="sticky top-0 z-40 bg-ink/95 border-b border-ink-700">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-6">
        <Link to="/" className="flex items-baseline gap-1 font-mono">
          <span className="text-base font-bold text-bone tracking-tight">kraven</span>
          <span className="text-xs text-bone-mute">/hunter</span>
        </Link>

        <div className="flex items-center gap-1 ml-auto sm:ml-4">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `px-3 py-1.5 font-mono text-sm transition-colors ${
                  isActive ? "bg-phos text-ink" : "text-bone-dim hover:text-bone"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
          <a
            href="https://github.com/IamTyrone/Kraven-The-Hunter"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 font-mono text-sm text-bone-dim hover:text-bone"
          >
            source <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="hidden sm:flex items-center gap-2 ml-auto font-mono text-xs text-bone-dim" role="status">
          <span className={`w-2 h-2 ${s.dot}`} />
          {s.text}
        </div>
        <span className={`sm:hidden w-2 h-2 ${s.dot}`} role="status" aria-label={s.text} />
      </nav>
    </header>
  );
}
