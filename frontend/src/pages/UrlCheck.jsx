import { useState } from "react";
import {
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  ListChecks,
} from "lucide-react";

const VERDICT_STYLES = {
  Safe: {
    icon: ShieldCheck,
    ring: "text-emerald-400",
    badge: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  },
  Suspicious: {
    icon: ShieldQuestion,
    ring: "text-amber-400",
    badge: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  },
  "High Risk": {
    icon: ShieldAlert,
    ring: "text-rose-400",
    badge: "border-rose-400/40 bg-rose-400/10 text-rose-300",
  },
};

function RiskGauge({ score, colorClass }) {
  const circumference = 2 * Math.PI * 46;
  const offset = circumference - (score / 100) * circumference;

  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32">
      <circle
        cx="60"
        cy="60"
        r="46"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.12"
        strokeWidth="10"
      />

      <circle
        cx="60"
        cy="60"
        r="46"
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 60 60)"
        className={colorClass}
        style={{ transition: "stroke-dashoffset .8s ease" }}
      />

      <text
        x="60"
        y="66"
        textAnchor="middle"
        className="fill-ink font-display text-2xl font-semibold"
        style={{ fontSize: "26px" }}
      >
        {Number(score).toFixed(2)}%
      </text>
    </svg>
  );
}

export default function UrlCheck() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


async function handleSubmit(e) {
  e.preventDefault();

  if (!input.trim()) return;

  try {
    setLoading(true);
    setError("");
    setResult(null);

    const response = await fetch(
      "http://127.0.0.1:8000/api/url-check/",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: input.trim(),
        }),
      }
    );

    const data = await response.json();

    console.log("Django response:", data);

    if (!response.ok || !data.success) {
      setError(data.error || `Server error: ${response.status}`);
      return;
    }

    setResult({
      hostname: input,
      verdict: data.verdict,
      score: data.phishing,
      reasons: [
        `AI Model Verdict: ${data.verdict}`,
        `Legitimate Confidence: ${data.legitimate}%`,
        `Phishing Confidence: ${data.phishing}%`,
      ],
    });

  } catch (err) {
    console.error("API connection error:", err);
    setError(`Connection failed: ${err.message}`);

  } finally {
    setLoading(false);
  }
}


  const style = result ? VERDICT_STYLES[result.verdict] : null;
  const VerdictIcon = style?.icon;

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 lg:px-10">
      <span className="inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-panel px-4 py-1.5 text-xs font-medium text-cyan">
        URL Scanner
      </span>

      <h1 className="mt-6 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
        Check a link before you click it.
      </h1>

      <p className="mt-4 max-w-xl text-muted">
        Paste any URL below and let our AI model predict whether it is safe or
        phishing.
      </p>

      {/* Search */}
      <form
        onSubmit={handleSubmit}
        className="mt-8 flex flex-col gap-3 sm:flex-row"
      >
        <div className="flex flex-1 items-center gap-3 rounded-lg border border-border bg-panel px-4 py-3.5">
          <Search className="h-5 w-5 text-muted" />

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="https://example.com"
            className="w-full bg-transparent text-ink placeholder:text-muted focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-gradient-to-r from-blue to-cyan px-7 py-3.5 text-sm font-semibold text-bg shadow-[0_0_24px_-6px_theme(colors.cyan)] transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? "Analyzing..." : "Scan URL"}
        </button>
      </form>

      {error && (
        <p className="mt-4 text-red-400">
          {error}
          
      {loading && (
        <div className="mt-10 flex flex-col items-center justify-center rounded-xl border border-cyan/20 bg-panel p-10">
          <div className="relative h-16 w-16">
            <div className="absolute inset-0 rounded-full border-4 border-cyan/20" />
            <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-cyan-400" />
          </div>

          <h3 className="mt-6 text-lg font-semibold text-ink">
            AI is analyzing the URL
          </h3>

          <p className="mt-2 text-center text-sm text-muted">
            Extracting features and checking for phishing patterns...
          </p>
        </div>
      )}

{error && (
  <p className="mt-4 text-sm text-rose-400">
    {error}
  </p>
)}


          {error && <p className="mt-3 text-sm text-rose-400">{error}</p>}
        </p>
      )}

      {result && (
        <div className="mt-12 grid gap-6 lg:grid-cols-3">

          {/* Left */}
          <div className="rounded-xl border border-border bg-panel p-6">
            <div className="flex items-center gap-2">
              <ListChecks className="h-5 w-5 text-cyan" />
              <h3 className="font-semibold">
                AI Analysis
              </h3>
            </div>
            
            <ul className="mt-5 space-y-3">
              {result.reasons.map((reason, index) => (
                <li
                  key={index}
                  className="flex gap-2 text-sm text-muted"
                >
                  <span className="mt-2 h-2 w-2 rounded-full bg-cyan"></span>

                  {reason}
                </li>
              ))}
            </ul>
          </div>

          {/* Middle */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-panel p-6">

            {VerdictIcon && (
              <VerdictIcon
                className={`h-16 w-16 ${style.ring}`}
                strokeWidth={1.5}
              />
            )}

            <span
              className={`mt-5 rounded-full border px-4 py-2 font-semibold ${style.badge}`}
            >
              {result.verdict}
            </span>

            <p className="mt-4 break-all text-xs text-muted">
              {result.hostname}
            </p>
          </div>

          {/* Right */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-panel p-6">
            <RiskGauge
              score={result.score}
              colorClass={style.ring}
            />

            <p className="mt-3 text-sm text-muted">
              Phishing Probability
            </p>
          </div>

        </div>
      )}
    </section>
  );
}  