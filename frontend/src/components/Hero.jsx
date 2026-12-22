import { Play } from "lucide-react";
import ShieldOrbit from "./ShieldOrbit";

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* ambient background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_20%,rgba(34,211,238,0.12),transparent)]" />

      <div className="mx-auto grid max-w-7xl gap-16 px-6 py-16 lg:grid-cols-2 lg:items-center lg:px-10 lg:py-24">
        {/* Left: copy */}
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-panel px-4 py-1.5 text-xs font-medium text-cyan">
            AI Powered Cybersecurity Platform
          </span>

          <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl">
            Protect Every Click.
            <br />
            Detect Every <span className="text-cyan">Threat.</span>
          </h1>

          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
            Detect phishing websites, malware, spam emails, fraudulent SMS
            and AI-generated deepfakes from one intelligent platform.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button className="rounded-lg bg-gradient-to-r from-blue to-cyan px-7 py-3.5 text-sm font-semibold text-bg shadow-[0_0_28px_-6px_theme(colors.cyan)] transition-transform hover:scale-[1.03]">
              Get Started
            </button>
            <button className="flex items-center gap-3 rounded-lg border border-border px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:border-cyan/50">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cyan/15 text-cyan">
                <Play className="h-3.5 w-3.5" fill="currentColor" />
              </span>
              Watch Demo
            </button>
          </div>
        </div>

        {/* Right: shield graphic */}
        <ShieldOrbit />
      </div>
    </section>
  );
}
