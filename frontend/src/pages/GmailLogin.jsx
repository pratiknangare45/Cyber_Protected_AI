import { useState } from "react";
import { Mail, ShieldCheck, ArrowRight } from "lucide-react";
import { connectGmail } from "../utils/gmail";

export default function GmailLogin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin() {
    setLoading(true);
    setError("");

    try {
      const data = await connectGmail();

      if (!data.url) {
        throw new Error("Google authorization URL was not returned.");
      }

      window.location.assign(data.url);
    } catch (err) {
      setError(err.message || "Unable to connect Gmail.");
      setLoading(false);
    }
  }

  return (
    <section className="flex min-h-[75vh] items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-panel p-8 shadow-xl">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan/30 bg-cyan/10">
          <Mail className="h-7 w-7 text-cyan" />
        </div>

        <span className="text-xs font-semibold uppercase tracking-widest text-cyan">
          CyberProtected AI
        </span>

        <h1 className="mt-3 font-display text-3xl font-semibold text-ink">
          Secure your inbox.
        </h1>

        <p className="mt-3 text-sm leading-6 text-muted">
          Connect your Gmail account to scan your inbox for potential threats.
        </p>

        {error && (
          <p className="mt-4 text-sm text-rose-400">{error}</p>
        )}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue to-cyan px-5 py-3 font-semibold text-bg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Connecting..." : "Login with Google"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>

        <div className="mt-6 flex items-start gap-3 rounded-lg border border-border bg-bg/50 p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          <p className="text-xs leading-5 text-muted">
            Your Gmail connection uses Google's secure authorization.
            Your password is never shared with CyberProtected AI.
          </p>
        </div>
      </div>
    </section>
  );
}
