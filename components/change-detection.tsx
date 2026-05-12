'use client';

import { useState } from 'react';
import { getChanges } from '@/lib/api';
import type { ChangeResult, Subsidiary } from '@/lib/types';

// ─── Constants ─────────────────────────────────────────────────────────────────

const CURRENT_YEAR = 2025;
const YEAR_RANGE = Array.from(
  { length: CURRENT_YEAR - 1994 + 1 },
  (_, i) => CURRENT_YEAR - i,
);

// ─── Shimmer skeleton ─────────────────────────────────────────────────────────

function Skeleton() {
  return (
    <div className="space-y-4">
      {/* summary bar */}
      <div className="flex gap-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="glass shimmer h-7 rounded-full"
            style={{ width: `${72 + i * 24}px` }}
          />
        ))}
      </div>
      {/* two columns */}
      <div className="grid grid-cols-2 gap-4">
        {[0, 1].map((col) => (
          <div key={col} className="glass-card rounded-xl p-4 space-y-2">
            <div className="glass shimmer h-4 w-32 rounded-md" />
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="glass shimmer h-10 rounded-lg" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Subsidiary row ───────────────────────────────────────────────────────────

function SubRow({
  sub,
  accent,
}: {
  sub: Subsidiary;
  accent: 'green' | 'red';
}) {
  const borderColor = accent === 'green' ? '#22c55e' : '#ef4444';
  return (
    <div
      className="flex items-start gap-3 rounded-lg px-3 py-2.5"
      style={{
        borderLeft: `3px solid ${borderColor}`,
        background: accent === 'green' ? 'rgba(34,197,94,0.05)' : 'rgba(239,68,68,0.05)',
      }}
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm text-white/85 font-medium truncate">{sub.name}</p>
        <p className="text-xs text-white/40 mono mt-0.5">
          {sub.jurisdiction || '—'}
        </p>
      </div>
    </div>
  );
}

// ─── Jurisdiction chip ────────────────────────────────────────────────────────

function JurisChip({
  label,
  variant,
}: {
  label: string;
  variant: 'green' | 'red';
}) {
  const bg = variant === 'green' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)';
  const border = variant === 'green' ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)';
  const color = variant === 'green' ? '#4ade80' : '#f87171';
  return (
    <span
      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium"
      style={{ background: bg, border: `1px solid ${border}`, color }}
    >
      {label}
    </span>
  );
}

// ─── Results display ──────────────────────────────────────────────────────────

function ChangeResults({ result }: { result: ChangeResult }) {
  const addedCount = result.added.length;
  const removedCount = result.removed.length;
  const netChange = addedCount - removedCount;

  const isEmpty =
    addedCount === 0 &&
    removedCount === 0 &&
    result.new_jurisdictions.length === 0 &&
    result.exited_jurisdictions.length === 0;

  if (isEmpty) {
    return (
      <div className="glass-card rounded-xl p-8 text-center">
        <p className="text-white/40 text-sm">No changes detected between these years</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Summary pills */}
      <div className="flex flex-wrap gap-2">
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
          style={{
            background: 'rgba(34,197,94,0.12)',
            border: '1px solid rgba(34,197,94,0.3)',
            color: '#4ade80',
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: '#4ade80' }}
          />
          {addedCount.toLocaleString()} added
        </span>
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
          style={{
            background: 'rgba(239,68,68,0.12)',
            border: '1px solid rgba(239,68,68,0.3)',
            color: '#f87171',
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: '#f87171' }}
          />
          {removedCount.toLocaleString()} removed
        </span>
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.12)',
            color: netChange >= 0 ? '#4ade80' : '#f87171',
          }}
        >
          {netChange >= 0 ? '+' : ''}
          {netChange.toLocaleString()} net change
        </span>
      </div>

      {/* Two-column subsidiary lists */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Added */}
        <div className="glass-card rounded-xl overflow-hidden">
          <div
            className="px-4 py-3 border-b"
            style={{
              borderColor: 'rgba(34,197,94,0.2)',
              background: 'rgba(34,197,94,0.06)',
            }}
          >
            <h3 className="text-sm font-semibold" style={{ color: '#4ade80' }}>
              Added Subsidiaries
              <span className="ml-2 text-xs font-normal opacity-60">
                ({addedCount})
              </span>
            </h3>
          </div>
          <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
            {addedCount === 0 ? (
              <p className="text-white/30 text-xs text-center py-4">None</p>
            ) : (
              result.added.map((sub) => (
                <SubRow key={sub.id} sub={sub} accent="green" />
              ))
            )}
          </div>
        </div>

        {/* Removed */}
        <div className="glass-card rounded-xl overflow-hidden">
          <div
            className="px-4 py-3 border-b"
            style={{
              borderColor: 'rgba(239,68,68,0.2)',
              background: 'rgba(239,68,68,0.06)',
            }}
          >
            <h3 className="text-sm font-semibold" style={{ color: '#f87171' }}>
              Removed Subsidiaries
              <span className="ml-2 text-xs font-normal opacity-60">
                ({removedCount})
              </span>
            </h3>
          </div>
          <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
            {removedCount === 0 ? (
              <p className="text-white/30 text-xs text-center py-4">None</p>
            ) : (
              result.removed.map((sub) => (
                <SubRow key={sub.id} sub={sub} accent="red" />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Jurisdiction changes */}
      {(result.new_jurisdictions.length > 0 ||
        result.exited_jurisdictions.length > 0) && (
        <div className="glass-card rounded-xl p-4 space-y-3">
          {result.new_jurisdictions.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">
                New Jurisdictions
              </p>
              <div className="flex flex-wrap gap-2">
                {result.new_jurisdictions.map((j) => (
                  <JurisChip key={j} label={j} variant="green" />
                ))}
              </div>
            </div>
          )}
          {result.exited_jurisdictions.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">
                Exited Jurisdictions
              </p>
              <div className="flex flex-wrap gap-2">
                {result.exited_jurisdictions.map((j) => (
                  <JurisChip key={j} label={j} variant="red" />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

interface ChangeDetectionProps {
  ticker: string;
}

export default function ChangeDetection({ ticker }: ChangeDetectionProps) {
  const [fromYear, setFromYear] = useState(CURRENT_YEAR - 5);
  const [toYear, setToYear] = useState(CURRENT_YEAR);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ChangeResult | null>(null);

  const selectClass =
    'glass rounded-lg px-3 py-2 text-sm text-white/80 border border-white/10 focus:outline-none focus:border-[#da7756]/50 bg-transparent cursor-pointer appearance-none';

  async function handleCompare() {
    if (fromYear >= toYear) {
      setError('"From Year" must be earlier than "To Year".');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const data = await getChanges(ticker, fromYear, toYear);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load changes.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="glass-card rounded-xl p-4">
        <div className="flex flex-wrap items-end gap-4">
          {/* From year */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-white/40 uppercase tracking-wider">
              From Year
            </label>
            <select
              value={fromYear}
              onChange={(e) => setFromYear(Number(e.target.value))}
              className={selectClass}
            >
              {YEAR_RANGE.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Divider */}
          <span className="text-white/25 text-sm pb-2">→</span>

          {/* To year */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-white/40 uppercase tracking-wider">
              To Year
            </label>
            <select
              value={toYear}
              onChange={(e) => setToYear(Number(e.target.value))}
              className={selectClass}
            >
              {YEAR_RANGE.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Compare button */}
          <button
            onClick={handleCompare}
            disabled={loading}
            className="px-5 py-2 rounded-lg text-sm font-semibold text-white transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: 'linear-gradient(135deg, #da7756, #c4623d)',
              boxShadow: '0 2px 12px #da775640',
            }}
          >
            {loading ? 'Comparing…' : 'Compare'}
          </button>
        </div>

        {error && (
          <p className="mt-3 text-xs text-rose-400">{error}</p>
        )}
      </div>

      {/* Results */}
      {loading && <Skeleton />}
      {!loading && result && <ChangeResults result={result} />}
    </div>
  );
}
