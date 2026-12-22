
import { useEffect, useRef, useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  RefreshCw,
  Mail,
} from "lucide-react";

import {
  getGmailStatus,
  connectGmail,
  listMessageIds,
  getMessageDetails,
} from "../utils/gmail";

import { classifyEmailText } from "../utils/classifyEmail";

const VERDICT_META = {
  "Not Spam": {
    icon: ShieldCheck,
    text: "text-emerald-300",
    badge: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  },
  Suspicious: {
    icon: ShieldQuestion,
    text: "text-amber-300",
    badge: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  },
  Spam: {
    icon: ShieldAlert,
    text: "text-rose-300",
    badge: "border-rose-400/40 bg-rose-400/10 text-rose-300",
  },
  Analyzing: {
    icon: RefreshCw,
    text: "text-cyan-300",
    badge: "border-cyan-400/40 bg-cyan-400/10 text-cyan-300",
  },
  "Analysis failed": {
    icon: ShieldAlert,
    text: "text-rose-300",
    badge: "border-rose-400/40 bg-rose-400/10 text-rose-300",
  },
  "Not analyzed": {
    icon: ShieldQuestion,
    text: "text-slate-400",
    badge: "border-slate-400/30 bg-slate-400/10 text-slate-400",
  },
};

export default function Inbox() {
  const scanIdRef = useRef(0);

  const [connection, setConnection] = useState({
    loading: true,
    connected: false,
    email: "",
  });

  const [emails, setEmails] = useState([]);
  const [nextPageToken, setNextPageToken] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    async function checkConnection() {
      const params = new URLSearchParams(window.location.search);
      const gmailResult = params.get("gmail");

      if (gmailResult === "connected") {
        setNotice("Gmail connected successfully.");
      } else if (gmailResult && gmailResult !== "connected") {
        setError(`Gmail connection failed: ${gmailResult}`);
      }

      if (gmailResult) {
        window.history.replaceState(
          {},
          document.title,
          window.location.pathname
        );
      }

      try {
        const data = await getGmailStatus();

        setConnection({
          loading: false,
          connected: data.connected,
          email: data.email || "",
        });
      } catch (err) {
        setConnection({
          loading: false,
          connected: false,
          email: "",
        });

        setError(err.message);
      }
    }

    checkConnection();
  }, []);

  async function handleConnect() {
    setError("");
    setNotice("");

    try {
      const data = await connectGmail();

      if (!data.url) {
        throw new Error("Google authorization URL was not returned.");
      }

      window.location.assign(data.url);
    } catch (err) {
      setError(err.message || "Unable to start Gmail connection.");
    }
  }

  // Automatically analyze Gmail messages using DistilBERT.
  async function analyzeEmails(messages, scanId) {
    for (const email of messages) {
      if (scanId !== scanIdRef.current) return;

      try {
        // Fetch the complete email from Gmail.
        const details = await getMessageDetails(email.id);

        if (scanId !== scanIdRef.current) return;

        // Prepare content for the AI model.
        const emailText = `
Subject: ${details.subject || email.subject}


${details.bodyText || email.snippet}
        `.trim();

        if (!emailText.trim()) {
          throw new Error("Email has no content to analyze.");
        }

        // Send email content to Django DistilBERT API.
        const result = await classifyEmailText(emailText);

        if (scanId !== scanIdRef.current) return;

        // Update the matching email only.
        setEmails((previous) =>
          previous.map((item) =>
            item.id === email.id
              ? {
                  ...item,
                  verdict: result.verdict,
                  spamScore: result.spam,
                  legitimateScore: result.legitimate,
                  confidence: result.confidence
                }
              : item
          )
        );
      } catch (err) {
        console.error(
          `Analysis failed for email ${email.id}:`,
          err
        );

        if (scanId !== scanIdRef.current) return;

        setEmails((previous) =>
          previous.map((item) =>
            item.id === email.id
              ? { ...item, verdict: "Analysis failed" }
              : item
          )
        );
      }
    }
  }

  // Add inbox messages and immediately start AI analysis.
  function addInboxMessages(messages, scanId) {
    const newEmails = (messages || []).map((message) => ({
      id: message.id,
      subject: message.subject || "(no subject)",
      from: message.from || "(unknown sender)",
      snippet: message.snippet || "",
      verdict: "Analyzing",
      spamScore: null,
      confidence: null,
      legitimateScore: null,
      unreachable: false,
    }));

    setEmails((previous) => [...previous, ...newEmails]);

    // Do not wait for AI analysis to finish before displaying emails.
    analyzeEmails(newEmails, scanId);
  }

  async function scanInbox() {
    // Invalidate any previous scan.
    const scanId = ++scanIdRef.current;

    setStatus("loading");
    setError("");
    setEmails([]);
    setNextPageToken(null);

    try {
      const data = await listMessageIds();

      if (scanId !== scanIdRef.current) return;

      addInboxMessages(data.messages, scanId);

      setNextPageToken(data.nextPageToken || null);
      setStatus("done");
    } catch (err) {
      console.error("Inbox scan failed:", err);

      if (scanId !== scanIdRef.current) return;

      setError(err.message || "Couldn't load your inbox.");
      setStatus("idle");
    }
  }

  async function loadMoreEmails() {
    if (!nextPageToken || loadingMore) return;

    setLoadingMore(true);
    setError("");

    try {
      const data = await listMessageIds(nextPageToken);

      const scanId = scanIdRef.current;

      addInboxMessages(data.messages, scanId);

      setNextPageToken(data.nextPageToken || null);
    } catch (err) {
      console.error("Could not load more emails:", err);

      setError(err.message || "Couldn't load more emails.");
    } finally {
      setLoadingMore(false);
    }
  }

  const spamCount = emails.filter(
    (email) => email.verdict === "Spam"
  ).length;

  const cleanCount = emails.filter(
    (email) => email.verdict === "Not Spam"
  ).length;

  const analyzingCount = emails.filter(
    (email) => email.verdict === "Analyzing"
  ).length;

  return (
    <section className="mx-auto max-w-5xl px-6 py-16 lg:px-10">
      <span className="inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-panel px-4 py-1.5 text-xs font-medium text-cyan">
        Inbox Scanner
      </span>

      <h1 className="mt-6 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
        Scan your real inbox for spam.
      </h1>

      <p className="mt-4 max-w-xl text-muted">
        Connect your Gmail account to automatically analyze
        your emails using our AI spam detection model.
      </p>

      {notice && (
        <p className="mt-5 text-sm text-emerald-400">
          {notice}
        </p>
      )}

      {error && (
        <p className="mt-5 text-sm text-rose-400">
          {error}
        </p>
      )}

      {connection.loading ? (
        <div className="mt-10 rounded-xl border border-border bg-panel px-5 py-8 text-center text-sm text-muted">
          Checking Gmail connection...
        </div>
      ) : !connection.connected ? (
        <div className="mt-10 rounded-xl border border-border bg-panel p-6">
          <div className="flex items-center gap-3">
            <Mail className="h-6 w-6 text-cyan" />

            <h2 className="text-lg font-semibold text-ink">
              Connect your Gmail account
            </h2>
          </div>

          <p className="mt-3 text-sm text-muted">
            You'll be redirected to Google to authorize read-only
            inbox access. Your Gmail connection will be handled
            securely by our Django backend.
          </p>

          <button
            onClick={handleConnect}
            className="mt-6 flex items-center justify-center gap-3 rounded-lg border border-border bg-panel px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-cyan/50"
          >
            <Mail className="h-5 w-5 text-cyan" />
            Connect Gmail
          </button>
        </div>
      ) : (
        <>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-panel px-5 py-4">
            <div>
              <p className="text-sm font-medium text-ink">
                Gmail connected
              </p>

              <p className="mt-1 text-xs text-muted">
                {connection.email}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={scanInbox}
                disabled={status === "loading"}
                className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue to-cyan px-5 py-2.5 text-sm font-semibold text-bg disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${
                    status === "loading" ? "animate-spin" : ""
                  }`}
                />

                {status === "loading" ? "Loading..." : "Scan Inbox"}
              </button>

              <button
                onClick={handleConnect}
                className="rounded-lg border border-border px-4 py-2.5 text-sm text-muted hover:text-ink"
              >
                Reconnect
              </button>
            </div>
          </div>

          {emails.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-4 text-sm">
              <span className="text-muted">
                {emails.length} loaded
              </span>

              <span className="text-rose-300">
                {spamCount} spam
              </span>

              <span className="text-emerald-300">
                {cleanCount} clean
              </span>

              {analyzingCount > 0 && (
                <span className="text-cyan-300">
                  {analyzingCount} analyzing
                </span>
              )}
            </div>
          )}

          <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-panel">
            {emails.map((email) => {
              const meta =
                VERDICT_META[email.verdict] ||
                VERDICT_META["Not analyzed"];

              const Icon = meta.icon;

              return (
                <div
                  key={email.id}
                  className="flex items-start gap-4 px-5 py-4"
                >
                  <Icon
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      meta.text
                    } ${
                      email.verdict === "Analyzing"
                        ? "animate-spin"
                        : ""
                    }`}
                    strokeWidth={1.75}
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-sm font-medium text-ink">
                        {email.from}
                      </p>

                      <span
                        className={`shrink-0 rounded-full border px-3 py-0.5 text-xs font-semibold ${meta.badge}`}
                      >
                        {email.verdict}
                      </span>
                    </div>

                    <p className="mt-0.5 truncate text-sm text-ink/90">Subject:
                      {email.subject}
                    </p>

                    <p className="mt-0.5 truncate text-xs text-muted">
                      {email.snippet}
                    </p>

                    {email.spamScore !== null && (
                      <p className="mt-2 text-xs text-muted">
                      
                        Confidance:{" "}
                        <span className="font-semibold text-ink">
                          {email.confidence}%
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              );
            })}

            {status === "loading" && emails.length === 0 && (
              <div className="px-5 py-8 text-center text-sm text-muted">
                Loading your inbox...
              </div>
            )}

            {status === "idle" && emails.length === 0 && (
              <div className="px-5 py-8 text-center text-sm text-muted">
                Click "Scan Inbox" to load your recent emails.
              </div>
            )}

            {status === "done" && emails.length === 0 && (
              <div className="px-5 py-8 text-center text-sm text-muted">
                No messages could be loaded from your inbox.
              </div>
            )}
          </div>

          {nextPageToken && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={loadMoreEmails}
                disabled={loadingMore}
                className="rounded-lg border border-cyan/40 bg-panel px-6 py-3 text-sm font-semibold text-cyan transition hover:bg-cyan/10 disabled:opacity-60"
              >
                {loadingMore
                  ? "Loading more..."
                  : "Load More Emails"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
