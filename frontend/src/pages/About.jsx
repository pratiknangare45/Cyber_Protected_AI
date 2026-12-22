export default function About() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-20 lg:px-10">
      <span className="inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-panel px-4 py-1.5 text-xs font-medium text-cyan">
        About Us
      </span>
      <h1 className="mt-6 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
        Built to keep people safe online.
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
        CyberProtected AI combines threat intelligence and machine learning
        to spot phishing sites, malware, spam, fraudulent SMS, and
        AI-generated deepfakes before they reach you. Add your team's story,
        mission, and milestones here.
      </p>
    </section>
  );
}
