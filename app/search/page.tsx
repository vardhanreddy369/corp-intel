"use client";

import { useEffect, useRef, useState, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Building2, ArrowRight, AlertCircle, DownloadCloud } from "lucide-react";
import { searchCompanies, triggerFetch } from "@/lib/api";
import type { SearchResult } from "@/lib/types";

// ── Skeleton placeholder cards ─────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="glass-card rounded-2xl p-6">
      <div className="shimmer mb-3 h-5 w-3/5 rounded-lg bg-white/6" />
      <div className="flex gap-2">
        <div className="shimmer h-4 w-14 rounded-md bg-white/5" />
        <div className="shimmer h-4 w-24 rounded-md bg-white/5" />
      </div>
      <div className="mt-4 shimmer h-4 w-1/3 rounded-lg bg-white/5" />
      <div className="mt-6 shimmer h-9 w-full rounded-xl bg-white/5" />
    </div>
  );
}

// ── Result card ────────────────────────────────────────────────────────────

function ResultCard({ result }: { result: SearchResult }) {
  const router = useRouter();
  return (
    <div className="glass-card rounded-2xl p-6 flex flex-col gap-4">
      {/* Company name */}
      <div className="flex items-start gap-3">
        <div
          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
          style={{
            background: "oklch(0.65 0.15 35 / 10%)",
            border: "1px solid oklch(0.65 0.15 35 / 18%)",
          }}
        >
          <Building2 className="h-4 w-4" style={{ color: "#da7756" }} strokeWidth={1.75} />
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold leading-tight text-white">
            {result.name}
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            {result.ticker && (
              <span
                className="mono rounded-md px-2 py-0.5 text-xs font-bold tracking-wider"
                style={{
                  color: "#da7756",
                  background: "oklch(0.65 0.15 35 / 12%)",
                  border: "1px solid oklch(0.65 0.15 35 / 20%)",
                }}
              >
                {result.ticker}
              </span>
            )}
            <span className="mono text-xs text-white/35">
              CIK&nbsp;{result.cik}
            </span>
          </div>
        </div>
      </div>

      {/* Stat */}
      <div className="flex items-center gap-1.5">
        <span
          className="stat-number text-lg"
          style={{ color: "#da7756" }}
        >
          {result.total_subsidiaries.toLocaleString()}
        </span>
        <span className="text-sm text-white/40">subsidiaries</span>
      </div>

      {/* CTA */}
      <button
        onClick={() => router.push(`/company/${result.ticker || result.cik}`)}
        className="group flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/4 py-2.5 text-sm font-medium text-white/80 transition-all hover:border-[#da7756]/30 hover:bg-[#da7756]/8 hover:text-white active:scale-95"
      >
        View Dashboard
        <ArrowRight
          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
          strokeWidth={2}
        />
      </button>
    </div>
  );
}

// ── Main inner component (uses useSearchParams) ───────────────────────────

function SearchPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetching, setFetching] = useState(false);
  const [fetchMsg, setFetchMsg] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const doSearch = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) {
      setResults([]);
      setSearched(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    setSearched(false);
    setFetchMsg(null);
    try {
      const data = await searchCompanies(trimmed);
      setResults(data);
      setSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed. Is the backend running?");
      setResults([]);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  }, []);

  // Run on mount if there's an initial query
  useEffect(() => {
    if (initialQuery) {
      doSearch(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setQuery(val);
    // Update URL without navigation (shallow)
    const url = val.trim()
      ? `/search?q=${encodeURIComponent(val.trim())}`
      : "/search";
    window.history.replaceState(null, "", url);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      doSearch(val);
    }, 300);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    doSearch(query);
  }

  async function handleFetchFromEDGAR() {
    setFetching(true);
    setFetchMsg(null);
    try {
      const res = await triggerFetch(query.trim());
      setFetchMsg(
        res.job_id
          ? `Fetch job started (ID: ${res.job_id}). Check back in a few minutes.`
          : "Fetch requested. Check back shortly."
      );
      // Re-search after a short delay to catch fast results
      setTimeout(() => doSearch(query), 3000);
    } catch {
      setFetchMsg("Could not start EDGAR fetch. Please try again.");
    } finally {
      setFetching(false);
    }
  }

  const showEmpty = searched && !loading && !error && results.length === 0;
  const showResults = searched && !loading && !error && results.length > 0;

  return (
    <main className="relative flex min-h-screen flex-col">
      {/* Background */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background: `
            radial-gradient(ellipse 70% 40% at 50% -5%, oklch(0.65 0.15 35 / 12%) 0%, transparent 60%),
            radial-gradient(ellipse 50% 30% at 85% 85%, oklch(0.55 0.18 280 / 8%) 0%, transparent 55%),
            oklch(0.10 0.01 260)
          `,
        }}
      />

      {/* Top search bar */}
      <header className="sticky top-0 z-20 border-b border-white/8 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
          {/* Logo / back */}
          <button
            onClick={() => router.push("/")}
            className="shrink-0 text-sm font-semibold tracking-tight text-white/70 transition-colors hover:text-white"
          >
            Corp<span style={{ color: "#da7756" }}>Intel</span>
          </button>

          <div className="h-4 w-px bg-white/10" />

          <form onSubmit={handleSubmit} className="flex flex-1 items-center">
            <div
              className="glass-card flex flex-1 items-center gap-3 rounded-xl px-3 py-2"
              style={{ boxShadow: "none" }}
            >
              <Search className="h-4 w-4 shrink-0 text-white/30" strokeWidth={2} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={handleChange}
                placeholder="Search by company name or ticker..."
                className="flex-1 bg-transparent text-sm text-white placeholder:text-white/30 focus:outline-none"
                autoComplete="off"
                spellCheck={false}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setResults([]);
                    setSearched(false);
                    window.history.replaceState(null, "", "/search");
                    inputRef.current?.focus();
                  }}
                  className="shrink-0 text-xs text-white/30 transition-colors hover:text-white/60"
                >
                  ✕
                </button>
              )}
            </div>
          </form>
        </div>
      </header>

      {/* Content area */}
      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">

        {/* Loading skeletons */}
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        )}

        {/* Results grid */}
        {showResults && (
          <>
            <p className="mb-4 text-xs text-white/30">
              {results.length} result{results.length !== 1 ? "s" : ""} for &ldquo;{query.trim()}&rdquo;
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((r) => (
                <ResultCard key={r.cik} result={r} />
              ))}
            </div>
          </>
        )}

        {/* Empty state */}
        {showEmpty && (
          <div className="glass-card mx-auto flex max-w-md flex-col items-center rounded-2xl p-10 text-center">
            <div
              className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl"
              style={{
                background: "oklch(0.65 0.15 35 / 8%)",
                border: "1px solid oklch(0.65 0.15 35 / 16%)",
              }}
            >
              <Building2 className="h-6 w-6 text-white/25" strokeWidth={1.5} />
            </div>
            <h2 className="mb-2 text-base font-semibold text-white">
              No companies found for &ldquo;{query.trim()}&rdquo;
            </h2>
            <p className="mb-6 text-sm text-white/40">
              We can fetch it live from SEC EDGAR and add it to our database.
            </p>

            {fetchMsg ? (
              <p className="rounded-xl border border-white/10 bg-white/4 px-4 py-3 text-sm text-white/60">
                {fetchMsg}
              </p>
            ) : (
              <button
                onClick={handleFetchFromEDGAR}
                disabled={fetching}
                className="group inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-all active:scale-95 disabled:opacity-60"
                style={{
                  background: "linear-gradient(135deg, #da7756, #c4623d)",
                  boxShadow: "0 2px 16px #da775640",
                }}
              >
                <DownloadCloud
                  className={`h-4 w-4 ${fetching ? "animate-bounce" : ""}`}
                  strokeWidth={2}
                />
                {fetching ? "Fetching…" : "Fetch from EDGAR"}
              </button>
            )}
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="glass-card mx-auto flex max-w-md items-start gap-3 rounded-2xl p-6">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0"
              style={{ color: "#da7756" }}
              strokeWidth={2}
            />
            <div>
              <p className="text-sm font-medium text-white">Search failed</p>
              <p className="mt-1 text-sm text-white/45">{error}</p>
            </div>
          </div>
        )}

        {/* Prompt state (no query yet) */}
        {!loading && !searched && !query.trim() && (
          <div className="flex flex-col items-center pt-16 text-center">
            <p className="text-sm text-white/30">
              Type a company name or ticker to search the database.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

// ── Export with Suspense boundary (required for useSearchParams in Next 14) ─

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <span className="text-sm text-white/30">Loading…</span>
        </div>
      }
    >
      <SearchPageInner />
    </Suspense>
  );
}
