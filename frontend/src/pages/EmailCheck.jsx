import { useState } from "react";
import {
  Mail,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  ListChecks,
} from "lucide-react";

const VERDICT_STYLES = {
  "Not Spam": {
    icon: ShieldCheck,
    ring: "text-emerald-400",
    badge: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  },
  Suspicious: {
    icon: ShieldQuestion,
    ring: "text-amber-400",
    badge: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  },
  Spam: {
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
        {score}%
      </text>
    </svg>
  );
}

export default function EmailCheck() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!input.trim()) return;

    try {
      setError("");
      setLoading(true);

      // NOTE: point this at wherever your Django email-check view lives.
      // Match whatever field name your view's serializer/request.data expects —
      // this assumes it reads `email_text` from the POST body.
      const response = await fetch("http://127.0.0.1:8000/api/email-check/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email_text: input,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        setError(data.error || "Something went wrong while scanning this email.");
        setResult(null);
        return;
      }

      // Expected shape from the model, mirroring your url-check endpoint:
      // { success: true, verdict: "Spam" | "Suspicious" | "Not Spam",
      //   spam: <0-100>, legitimate: <0-100> }
      const analysis = {
        verdict: data.verdict,
        score: data.spam,
        reasons: [
          `AI Model Verdict: ${data.verdict}`,
          `Legitimate Confidence: ${data.legitimate}%`,
          `Spam Confidence: ${data.spam}%`,
        ],
      };

      setResult(analysis);
    } catch (err) {
      console.error(err);
      setError("Unable to connect to Django backend.");
    } finally {
      setLoading(false);
    }
  }

  const style = result ? VERDICT_STYLES[result.verdict] : null;
  const VerdictIcon = style?.icon;

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 lg:px-10">
      <span className="inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-panel px-4 py-1.5 text-xs font-medium text-cyan">
        Email Scanner
      </span>

      <h1 className="mt-6 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
        Check an email before you trust it.
      </h1>

      <p className="mt-4 max-w-xl text-muted">
        Paste the email's subject and body below and let our AI model predict
        whether it's spam.
      </p>

      {/* Input */}
      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3">
        <div className="flex items-start gap-3 rounded-lg border border-border bg-panel px-4 py-3.5 focus-within:border-cyan/50">
          <Mail className="mt-1 h-5 w-5 shrink-0 text-muted" />
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste the email subject and body here..."
            rows={7}
            className="w-full resize-y bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="self-start rounded-lg bg-gradient-to-r from-blue to-cyan px-7 py-3.5 font-semibold text-bg transition-transform hover:scale-[1.02] disabled:opacity-60"
        >
          {loading ? "Scanning..." : "Scan Email"}
        </button>
      </form>

      {error && <p className="mt-4 text-red-400">{error}</p>}

      {result && (
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {/* Left: reasons */}
          <div className="rounded-xl border border-border bg-panel p-6">
            <div className="flex items-center gap-2">
              <ListChecks className="h-5 w-5 text-cyan" />
              <h3 className="font-semibold">AI Analysis</h3>
            </div>
            <ul className="mt-5 space-y-3">
              {result.reasons.map((reason, index) => (
                <li key={index} className="flex gap-2 text-sm text-muted">
                  <span className="mt-2 h-2 w-2 rounded-full bg-cyan"></span>
                  {reason}
                </li>
              ))}
            </ul>
          </div>

          {/* Middle: verdict */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-panel p-6">
            {VerdictIcon && (
              <VerdictIcon className={`h-16 w-16 ${style.ring}`} strokeWidth={1.5} />
            )}
            <span className={`mt-5 rounded-full border px-4 py-2 font-semibold ${style.badge}`}>
              {result.verdict}
            </span>
          </div>

          {/* Right: risk score */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-panel p-6">
            <RiskGauge score={result.score} colorClass={style.ring} />
            <p className="mt-3 text-sm text-muted">Spam Probability</p>
          </div>
        </div>
      )}
    </section>
  );
}
