import { Link } from "react-router-dom";
import { Globe, Mail, Bug, Video, MessageSquareText } from "lucide-react";

const NODES = [
  { icon: Globe, label: "URL", top: 3, left: 50, delay: "0s", to: "/url-check" },
  { icon: Bug, label: "Malware", top: 27, left: 93, delay: "0.6s", to: null },
  { icon: Video, label: "Deepfake", top: 73, left: 93, delay: "1.2s", to: null },
  { icon: MessageSquareText, label: "SMS", top: 97, left: 50, delay: "1.8s", to: null },
  { icon: Mail, label: "Email", top: 27, left: 7, delay: "2.4s", to: "/gmail-login" },
];

export default function ShieldOrbit() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[560px]">
      {/* concentric rings, rotating in opposite directions */}
      <div className="absolute inset-[6%] rounded-full border border-cyan/10" />
      <div className="absolute inset-[18%] animate-[spin_50s_linear_infinite] rounded-full border border-dashed border-cyan/15" />
      <div
        className="absolute inset-[30%] rounded-full border border-cyan/20"
        style={{ animation: "spin 34s linear infinite reverse" }}
      />

      {/* energy lines from core to each node */}
      <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100">
        {NODES.map((n, i) => (
          <line
            key={n.label}
            x1="50"
            y1="50"
            x2={n.left}
            y2={n.top}
            stroke="url(#lineGrad)"
            strokeWidth="0.4"
            strokeDasharray="3 4"
            style={{ animation: `dash-flow 1.4s linear infinite`, animationDelay: n.delay }}
          />
        ))}
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* base glow */}
      <div className="absolute bottom-[2%] left-1/2 h-8 w-2/3 -translate-x-1/2 rounded-full bg-cyan/30 blur-2xl" />

      {/* central shield */}
      <div className="absolute left-1/2 top-1/2 flex h-[40%] w-[40%] -translate-x-1/2 -translate-y-1/2 items-center justify-center">
        {/* pulsing rings behind shield */}
        <span
          className="absolute h-full w-full rounded-full border border-cyan/40"
          style={{ animation: "ring-pulse 2.4s ease-out infinite" }}
        />
        <span
          className="absolute h-full w-full rounded-full border border-cyan/40"
          style={{ animation: "ring-pulse 2.4s ease-out infinite", animationDelay: "1.2s" }}
        />

        <svg
          viewBox="0 0 200 220"
          className="relative h-full w-full"
          style={{ animation: "shield-breathe 3.2s ease-in-out infinite" }}
        >
          <defs>
            <linearGradient id="shieldFill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0c2334" />
              <stop offset="100%" stopColor="#0891b2" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="shieldStroke" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#67e8f9" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
            <clipPath id="shieldClip">
              <path d="M100 8 L184 40 V108 C184 156 148 194 100 214 C52 194 16 156 16 108 V40 Z" />
            </clipPath>
          </defs>

          {/* shield body */}
          <path
            d="M100 8 L184 40 V108 C184 156 148 194 100 214 C52 194 16 156 16 108 V40 Z"
            fill="url(#shieldFill)"
            stroke="url(#shieldStroke)"
            strokeWidth="3"
          />

          {/* faceted centerline */}
          <path d="M100 8 V214" stroke="#67e8f9" strokeOpacity="0.5" strokeWidth="1.5" />
          {/* inner facet lines */}
          <path d="M100 8 L52 108 L100 214" fill="none" stroke="#67e8f9" strokeOpacity="0.25" strokeWidth="1" />
          <path d="M100 8 L148 108 L100 214" fill="none" stroke="#67e8f9" strokeOpacity="0.25" strokeWidth="1" />

          {/* scan sweep, clipped to shield shape */}
          <g clipPath="url(#shieldClip)">
            <rect
              x="0"
              y="0"
              width="200"
              height="60"
              fill="url(#shieldFill)"
              opacity="0"
            />
            <rect
              x="0"
              y="0"
              width="200"
              height="50"
              fill="#67e8f9"
              opacity="0.18"
              style={{ animation: "scan-sweep 3.2s ease-in-out infinite" }}
            />
          </g>

          {/* checkmark */}
          <path
            d="M68 110 L92 136 L136 84"
            fill="none"
            stroke="#e7eefc"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* glowing core spark */}
        <span
          className="absolute h-3 w-3 rounded-full bg-white"
          style={{ boxShadow: "0 0 20px 6px #22d3ee" }}
        />
        <span
          className="absolute h-3 w-3 rounded-full border border-cyan"
          style={{ animation: "core-pulse 1.8s ease-out infinite" }}
        />
      </div>

      {/* orbit nodes */}
      {NODES.map(({ icon: Icon, label, top, left, delay, to }) => {
        const Wrapper = to ? Link : "div";
        return (
          <Wrapper
            key={label}
            to={to || undefined}
            className={`absolute flex flex-col items-center gap-2 ${to ? "cursor-pointer" : ""}`}
            style={{
              top: `${top}%`,
              left: `${left}%`,
              animation: "float-node 4s ease-in-out infinite",
              animationDelay: delay,
            }}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-cyan/30 bg-panel shadow-[0_0_18px_-4px_theme(colors.cyan)] transition-transform hover:scale-110 sm:h-16 sm:w-16">
              <Icon className="h-6 w-6 text-cyan" strokeWidth={1.75} />
            </div>
            <span className="text-xs font-medium text-muted">{label}</span>
          </Wrapper>
        );
      })}
    </div>
  );
}
