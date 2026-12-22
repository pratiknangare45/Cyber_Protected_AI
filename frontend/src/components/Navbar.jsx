import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { ShieldCheck, Menu, X } from "lucide-react";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/learn", label: "Learn" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-cyan/40 bg-panel">
            <ShieldCheck className="h-6 w-6 text-cyan" strokeWidth={1.75} />
            <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-cyan shadow-[0_0_10px_2px_theme(colors.cyan)]" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg font-semibold tracking-tight text-ink">
              CyberProtected <span className="text-cyan">AI</span>
            </span>
            <span className="block text-xs text-muted">AI Powered Cybersecurity Platform</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-9 lg:flex">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium transition-colors ${
                  isActive ? "text-ink" : "text-muted hover:text-ink"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {l.label}
                  {isActive && (
                    <span className="absolute -bottom-2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-cyan shadow-[0_0_8px_2px_theme(colors.cyan)]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <button className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-cyan/50 hover:text-cyan">
            Login
          </button>
          <button className="rounded-lg bg-gradient-to-r from-blue to-cyan px-5 py-2.5 text-sm font-semibold text-bg shadow-[0_0_20px_-4px_theme(colors.cyan)] transition-transform hover:scale-[1.03]">
            Sign Up
          </button>
        </div>

        {/* Mobile toggle */}
        <button
          className="text-ink lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-border bg-bg-soft px-6 py-5 lg:hidden">
          <nav className="flex flex-col gap-4">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `text-sm font-medium ${isActive ? "text-cyan" : "text-muted"}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-5 flex flex-col gap-3">
            <button className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-ink">
              Login
            </button>
            <button className="rounded-lg bg-gradient-to-r from-blue to-cyan px-5 py-2.5 text-sm font-semibold text-bg">
              Sign Up
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
