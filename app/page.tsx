"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, TrendingUp, GitCompareArrows, BrainCircuit, ArrowRight } from "lucide-react";

const STATS = [
  { value: "1.17M", label: "Subsidiaries" },
  { value: "21,748", label: "Companies" },
  { value: "30 yrs", label: "SEC Filings" },
];

const FEATURES = [
  {
    icon: TrendingUp,
    title: "30-Year Timeline",
    description:
      "Algorithmically computed TimeIn / TimeOut from SEC Exhibit 21 filings — see exactly when each subsidiary entered or exited the structure.",
  },
  {
    icon: GitCompareArrows,
    title: "Change Detection",
    description:
      "Detect acquisitions and divestitures year-over-year. Surface the exact filings where a subsidiary appeared or disappeared.",
  },
  {
    icon: BrainCircuit,
    title: "AI Analyst",
    description:
      "Ask natural-language questions about any corporate structure, grounded entirely in SEC filing data — no hallucinations.",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      inputRef.current?.focus();
      return;
    }
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center overflow-x-hidden">
      {/* Animated radial gradient background */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background: `
            radial-gradient(ellipse 90% 60% at 50% -10%, oklch(0.65 0.15 35 / 18%) 0%, transparent 65%),
            radial-gradient(ellipse 60% 40% at 80% 90%,  oklch(0.55 0.18 280 / 10%) 0%, transparent 55%),
            radial-gradient(ellipse 40% 30% at 10% 70%,  oklch(0.60 0.14 160 / 6%) 0%, transparent 50%),
            oklch(0.10 0.01 260)
          `,
        }}
      />

      {/* Subtle animated orb */}
      <div
        aria-hidden
        className="pointer-events-none fixed left-1/2 top-0 -z-10 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/3 rounded-full opacity-20"
        style={{
          background:
            "radial-gradient(circle, #da7756 0%, transparent 70%)",
          animation: "pulse 8s ease-in-out infinite alternate",
          filter: "blur(60px)",
        }}
      />

      {/* Hero Section */}
      <section className="flex w-full max-w-5xl flex-col items-center px-4 pt-28 pb-10 text-center sm:pt-36">
        {/* Badge */}
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium tracking-widest text-white/60 uppercase backdrop-blur-md">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: "#da7756", boxShadow: "0 0 6px #da7756" }}
          />
          SEC EDGAR Intelligence Platform
        </span>

        {/* Headline */}
        <h1 className="mb-4 text-5xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
          <span className="gradient-text">Corporate Subsidiary</span>
          <br />
          <span className="text-white">Intelligence</span>
        </h1>

        {/* Subheadline */}
        <p className="mb-10 max-w-xl text-base text-white/50 sm:text-lg">
          1.17M subsidiaries.&nbsp; 21,748 companies.&nbsp; 30 years of SEC filings.
        </p>

        {/* Search Card */}
        <form
          onSubmit={handleSubmit}
          className="glass-card w-full max-w-2xl rounded-2xl p-2"
          style={{
            boxShadow:
              "0 0 0 1px oklch(1 0 0 / 6%), 0 8px 40px oklch(0 0 0 / 40%), 0 0 60px oklch(0.65 0.15 35 / 8%)",
          }}
        >
          <div className="flex items-center gap-3">
            <Search
              className="ml-3 h-5 w-5 shrink-0 text-white/30"
              strokeWidth={2}
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by company name or ticker..."
              className="flex-1 bg-transparent py-3 text-base text-white placeholder:text-white/30 focus:outline-none"
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="submit"
              className="shrink-0 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-all active:scale-95"
              style={{
                background: "linear-gradient(135deg, #da7756, #c4623d)",
                boxShadow: "0 2px 12px #da775640",
              }}
            >
              Search
            </button>
          </div>
        </form>

        {/* Stat Pills */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-2 rounded-full border border-white/8 bg-white/4 px-4 py-2 backdrop-blur-md"
            >
              <span className="stat-number text-sm" style={{ color: "#da7756" }}>
                {s.value}
              </span>
              <span className="text-xs text-white/45">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Cards */}
      <section className="w-full max-w-5xl px-4 pb-12 pt-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="glass-card rounded-2xl p-6">
              <div
                className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl"
                style={{
                  background: "oklch(0.65 0.15 35 / 12%)",
                  border: "1px solid oklch(0.65 0.15 35 / 20%)",
                }}
              >
                <Icon className="h-5 w-5" style={{ color: "#da7756" }} strokeWidth={1.75} />
              </div>
              <h3 className="mb-2 text-base font-semibold text-white">{title}</h3>
              <p className="text-sm leading-relaxed text-white/45">{description}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => router.push("/search")}
            className="group inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold text-white transition-all active:scale-95"
            style={{
              background: "linear-gradient(135deg, #da7756, #c4623d)",
              boxShadow: "0 4px 20px #da775650",
            }}
          >
            Start Free
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              strokeWidth={2}
            />
          </button>
        </div>
      </section>

      <style jsx global>{`
        @keyframes pulse {
          0%   { transform: translateX(-50%) translateY(-33%) scale(1);   opacity: 0.15; }
          100% { transform: translateX(-50%) translateY(-33%) scale(1.25); opacity: 0.25; }
        }
      `}</style>
    </main>
  );
}
