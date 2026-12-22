const TOPICS = [
  { title: "Spotting phishing links", desc: "Learn the red flags in a suspicious URL before you click." },
  { title: "Malware basics", desc: "How malicious files get in, and how detection stops them." },
  { title: "Deepfake awareness", desc: "What AI-generated video and audio manipulation looks like." },
];

export default function Learn() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20 lg:px-10">
      <span className="inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-panel px-4 py-1.5 text-xs font-medium text-cyan">
        Learn
      </span>
      <h1 className="mt-6 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
        Cybersecurity, explained simply.
      </h1>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {TOPICS.map((t) => (
          <div
            key={t.title}
            className="rounded-xl border border-border bg-panel p-6 transition-colors hover:border-cyan/40"
          >
            <h3 className="font-display text-lg font-semibold text-ink">{t.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{t.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
