'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Area, AreaChart,
} from 'recharts';
import {
  Building2, Globe2, Calendar, TrendingUp, AlertCircle, ChevronLeft,
  ChevronRight, Filter, Loader2, Info, CheckCircle2, Clock, RefreshCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Company, Subsidiary, TimelineEntry } from '@/lib/types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

// ─── Types ────────────────────────────────────────────────────────────────────

type Tab = 'overview' | 'graph' | 'changes' | 'ai-analyst';

interface JurisdictionData {
  jurisdiction: string;
  count: number;
}

type CompanyData = {
  company: Company;
  subsidiaries: Subsidiary[];
  timeline: TimelineEntry[];
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getYearFromDate(date: string | null | undefined): string {
  if (!date) return '—';
  return date.slice(0, 4);
}

function buildJurisdictionData(subs: Subsidiary[]): JurisdictionData[] {
  const map: Record<string, number> = {};
  for (const s of subs) {
    const j = s.jurisdiction || 'Unknown';
    map[j] = (map[j] ?? 0) + 1;
  }
  return Object.entries(map)
    .map(([jurisdiction, count]) => ({ jurisdiction, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonRow() {
  return (
    <tr>
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 rounded glass shimmer" style={{ width: `${50 + (i * 11) % 40}%` }} />
        </td>
      ))}
    </tr>
  );
}

// ─── Badges ──────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const isActive = status?.toLowerCase() === 'active';
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wide',
        isActive
          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
          : 'bg-rose-500/15 text-rose-400 border border-rose-500/25',
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full', isActive ? 'bg-emerald-400' : 'bg-rose-400')} />
      {isActive ? 'Active' : 'Divested'}
    </span>
  );
}

function ConfidenceBadge({ confidence }: { confidence: string }) {
  const level = confidence?.toUpperCase();
  const styles: Record<string, string> = {
    HIGH: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    MEDIUM: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
    LOW: 'bg-rose-500/15 text-rose-400 border-rose-500/25',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border',
        styles[level] ?? 'bg-white/5 text-white/50 border-white/10',
      )}
    >
      {level || '—'}
    </span>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  icon: Icon,
  valueClass = '',
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  valueClass?: string;
}) {
  return (
    <div className="glass-card rounded-xl p-4 flex flex-col gap-2 flex-1 min-w-0">
      <div className="flex items-center gap-2 text-white/40 text-xs font-medium uppercase tracking-wider">
        <Icon className="w-3.5 h-3.5" />
        {label}
      </div>
      <div className={cn('stat-number text-2xl', valueClass)}>{value}</div>
    </div>
  );
}

// ─── EDGAR Fetch Banner ───────────────────────────────────────────────────────

type FetchStep = 'queued' | 'fetching' | 'parsing' | 'done';
const STEPS: FetchStep[] = ['queued', 'fetching', 'parsing', 'done'];
const STEP_LABELS: Record<FetchStep, string> = {
  queued: 'Queued',
  fetching: 'Fetching',
  parsing: 'Parsing',
  done: 'Done',
};

function EDGARBanner({ jobId, onDone }: { jobId: string; onDone: () => void }) {
  const [status, setStatus] = useState<FetchStep>('queued');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/fetch-status/${jobId}`);
        if (!res.ok) return;
        const data = await res.json() as { step: FetchStep };
        setStatus(data.step);
        if (data.step === 'done') {
          clearInterval(intervalRef.current!);
          setTimeout(onDone, 1200);
        }
      } catch {
        // silently ignore polling errors
      }
    }, 3000);
    return () => clearInterval(intervalRef.current!);
  }, [jobId, onDone]);

  const currentIdx = STEPS.indexOf(status);

  return (
    <div className="glass-card rounded-xl p-4 border border-blue-500/20 bg-blue-500/5 mb-6">
      <div className="flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-400 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-blue-300 font-semibold text-sm mb-3">
            This company is not in our database. Fetching from SEC EDGAR…
          </p>
          <div className="flex items-center gap-2">
            {STEPS.map((step, idx) => {
              const isPast = idx < currentIdx;
              const isCurrent = idx === currentIdx;
              const isFuture = idx > currentIdx;
              return (
                <div key={step} className="flex items-center gap-2">
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className={cn(
                        'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500',
                        isPast && 'bg-blue-500 text-white',
                        isCurrent && 'bg-blue-400/30 text-blue-300 border border-blue-400/50 animate-pulse',
                        isFuture && 'bg-white/5 text-white/30 border border-white/10',
                      )}
                    >
                      {isPast
                        ? <CheckCircle2 className="w-3.5 h-3.5" />
                        : isCurrent
                          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          : <Clock className="w-3 h-3" />}
                    </div>
                    <span className={cn(
                      'text-[10px] font-medium',
                      isCurrent ? 'text-blue-300' : isPast ? 'text-blue-400/70' : 'text-white/25',
                    )}>
                      {STEP_LABELS[step]}
                    </span>
                  </div>
                  {idx < STEPS.length - 1 && (
                    <div className={cn(
                      'w-8 h-px mb-4 transition-all duration-500',
                      idx < currentIdx ? 'bg-blue-500' : 'bg-white/10',
                    )} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Chart Tooltips (defined at module scope to avoid re-creation) ─────────────

function JurisdictionTooltip({ active, payload }: {
  active?: boolean;
  payload?: Array<{ value: number; payload: JurisdictionData }>;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card rounded-lg px-3 py-2 text-sm border border-[#da7756]/20">
      <span className="text-white/60">{payload[0].payload.jurisdiction}: </span>
      <span className="text-[#da7756] font-bold mono">{payload[0].value}</span>
    </div>
  );
}

function TimelineTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card rounded-lg px-3 py-2 text-sm border border-[#da7756]/20">
      <span className="text-white/60">{label}: </span>
      <span className="text-[#da7756] font-bold mono">{payload[0].value} subsidiaries</span>
    </div>
  );
}

// ─── Jurisdiction Chart ────────────────────────────────────────────────────────

function JurisdictionChart({ data }: { data: JurisdictionData[] }) {
  return (
    <div className="glass-card rounded-xl p-5">
      <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-4">
        Top Jurisdictions
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 16, top: 0, bottom: 0 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="jurisdiction"
            width={110}
            tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<JurisdictionTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="count" fill="#da7756" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Filing Timeline ───────────────────────────────────────────────────────────

function FilingTimeline({
  data,
  selectedYear,
  onYearClick,
}: {
  data: TimelineEntry[];
  selectedYear: number | null;
  onYearClick: (year: number) => void;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleClick = (payload: any) => {
    const year = payload?.activePayload?.[0]?.payload?.year;
    if (year) onYearClick(year as number);
  };

  return (
    <div className="glass-card rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider">
          Filing Timeline
        </h3>
        {selectedYear && (
          <button
            onClick={() => onYearClick(0)}
            className="text-xs text-white/40 hover:text-white/70 flex items-center gap-1 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            Clear filter ({selectedYear})
          </button>
        )}
      </div>
      <p className="text-xs text-white/35 mb-3">Click a year to filter the table</p>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} onClick={handleClick} style={{ cursor: 'pointer' }}>
          <defs>
            <linearGradient id="orangeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#da7756" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#da7756" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="year"
            tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide />
          <Tooltip content={<TimelineTooltip />} />
          <Area
            type="monotone"
            dataKey="count"
            stroke="#da7756"
            strokeWidth={2}
            fill="url(#orangeGrad)"
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            dot={(props: any) => {
              const { cx, cy, payload } = props as { cx?: number; cy?: number; payload: TimelineEntry };
              if (selectedYear && payload.year === selectedYear && cx != null && cy != null) {
                return <circle key={`dot-${payload.year}`} cx={cx} cy={cy} r={5} fill="#da7756" stroke="#fff" strokeWidth={2} />;
              }
              return <g key={`dot-${payload?.year ?? 'unknown'}`} />;
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Subsidiary Table ─────────────────────────────────────────────────────────

const FREE_ROW_LIMIT = 50;

function SubsidiaryTable({
  subsidiaries,
  loading,
}: {
  subsidiaries: Subsidiary[];
  loading: boolean;
}) {
  const [statusFilter, setStatusFilter] = useState('');
  const [jurisdictionFilter, setJurisdictionFilter] = useState('');
  const [confidenceFilter, setConfidenceFilter] = useState('');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 50;

  const jurisdictions = Array.from(new Set(subsidiaries.map((s) => s.jurisdiction).filter(Boolean))).sort();
  const statuses = Array.from(new Set(subsidiaries.map((s) => s.status).filter(Boolean))).sort();
  const confidences = Array.from(new Set(subsidiaries.map((s) => s.confidence).filter(Boolean))).sort();

  const filtered = subsidiaries.filter((s) => {
    if (statusFilter && s.status?.toLowerCase() !== statusFilter.toLowerCase()) return false;
    if (jurisdictionFilter && s.jurisdiction !== jurisdictionFilter) return false;
    if (confidenceFilter && s.confidence?.toUpperCase() !== confidenceFilter.toUpperCase()) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(Math.min(filtered.length, FREE_ROW_LIMIT) / PAGE_SIZE));
  const pageStart = (page - 1) * PAGE_SIZE;
  const pageEnd = Math.min(pageStart + PAGE_SIZE, FREE_ROW_LIMIT);
  const pageRows = filtered.slice(pageStart, pageEnd);

  const showPaywall = filtered.length > FREE_ROW_LIMIT;
  const lockedCount = filtered.length - FREE_ROW_LIMIT;

  const selectClass =
    'glass rounded-lg px-3 py-1.5 text-sm text-white/70 border border-white/10 focus:outline-none focus:border-[#da7756]/40 bg-transparent cursor-pointer';

  return (
    <div className="glass-card rounded-xl overflow-hidden">
      {/* Filters */}
      <div className="px-4 py-3 border-b border-white/5 flex flex-wrap items-center gap-3">
        <Filter className="w-4 h-4 text-white/40 shrink-0" />
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className={selectClass}
        >
          <option value="">All Statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select
          value={jurisdictionFilter}
          onChange={(e) => { setJurisdictionFilter(e.target.value); setPage(1); }}
          className={selectClass}
        >
          <option value="">All Jurisdictions</option>
          {jurisdictions.map((j) => <option key={j} value={j}>{j}</option>)}
        </select>
        <select
          value={confidenceFilter}
          onChange={(e) => { setConfidenceFilter(e.target.value); setPage(1); }}
          className={selectClass}
        >
          <option value="">All Confidence</option>
          {confidences.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <span className="ml-auto text-xs text-white/35 mono">
          {filtered.length.toLocaleString()} results
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/5">
              {['Name', 'Jurisdiction', 'First Seen', 'Last Seen', 'Status', 'Confidence'].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-white/35"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
              : pageRows.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3 font-medium text-white/90 max-w-[260px] truncate">{row.name}</td>
                    <td className="px-4 py-3 text-white/55 text-xs mono">{row.jurisdiction || '—'}</td>
                    <td className="px-4 py-3 text-white/55 text-xs mono">{getYearFromDate(row.time_in)}</td>
                    <td className="px-4 py-3 text-white/55 text-xs mono">{getYearFromDate(row.time_out)}</td>
                    <td className="px-4 py-3"><StatusBadge status={row.status} /></td>
                    <td className="px-4 py-3"><ConfidenceBadge confidence={row.confidence} /></td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {/* Pro paywall banner */}
      {showPaywall && !loading && (
        <div className="relative px-6 py-6 border-t border-white/5 bg-gradient-to-b from-transparent via-[#0a0a0f]/60 to-[#0a0a0f]/90">
          {/* Blurred ghost rows for visual effect */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none select-none opacity-20 blur-sm">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-4 px-4 py-3 border-b border-white/5">
                {[1, 2, 3, 4, 5, 6].map((j) => (
                  <div key={j} className="h-4 rounded bg-white/10" style={{ width: `${40 + (j * 13) % 40}%` }} />
                ))}
              </div>
            ))}
          </div>
          <div className="relative z-10 text-center">
            <div className="glass-card rounded-xl px-6 py-5 inline-block border border-[#da7756]/20 bg-[#da7756]/5 max-w-sm">
              <p className="text-[#da7756] font-semibold mb-1">
                Showing {FREE_ROW_LIMIT} of {filtered.length.toLocaleString()} results
              </p>
              <p className="text-white/50 text-sm mb-3">
                Upgrade to Pro for full access to all {lockedCount.toLocaleString()} additional subsidiaries
              </p>
              <button className="px-5 py-2 rounded-full text-sm font-semibold text-white bg-[#da7756] hover:bg-[#c9674a] transition-colors">
                Upgrade to Pro
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="px-4 py-3 border-t border-white/5 flex items-center justify-between text-xs text-white/40">
          <span>Page {page} of {totalPages}</span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-lg hover:bg-white/5 disabled:opacity-30 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(7, totalPages) }).map((_, i) => {
              const num = i + 1;
              return (
                <button
                  key={num}
                  onClick={() => setPage(num)}
                  className={cn(
                    'w-7 h-7 rounded-lg text-xs transition-colors',
                    page === num
                      ? 'bg-[#da7756] text-white font-bold'
                      : 'hover:bg-white/5 text-white/40',
                  )}
                >
                  {num}
                </button>
              );
            })}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-1.5 rounded-lg hover:bg-white/5 disabled:opacity-30 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Tab Bar ──────────────────────────────────────────────────────────────────

const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'graph', label: 'Graph' },
  { id: 'changes', label: 'Changes' },
  { id: 'ai-analyst', label: 'AI Analyst' },
];

function TabBar({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  return (
    <div className="glass rounded-xl p-1 flex gap-0.5 w-fit">
      {TABS.map(({ id, label }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={cn(
            'px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200',
            active === id
              ? 'bg-[#da7756] text-white shadow-lg shadow-[#da7756]/20'
              : 'text-white/50 hover:text-white/80 hover:bg-white/5',
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// ─── Coming Soon Placeholder ──────────────────────────────────────────────────

function ComingSoonTab({ label }: { label: string }) {
  return (
    <div className="glass-card rounded-xl p-12 flex flex-col items-center justify-center text-center gap-3">
      <div className="w-12 h-12 rounded-full glass flex items-center justify-center mb-2">
        <TrendingUp className="w-6 h-6 text-[#da7756]" />
      </div>
      <p className="font-semibold text-white/70">{label}</p>
      <p className="text-sm text-white/35 max-w-xs">
        This view is coming soon. Build with the API or check back later.
      </p>
    </div>
  );
}

// ─── Header Skeleton ──────────────────────────────────────────────────────────

function HeaderSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-9 w-64 rounded-xl glass shimmer" />
      <div className="h-4 w-96 rounded-lg glass shimmer" />
      <div className="flex gap-3 mt-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex-1 h-20 rounded-xl glass shimmer" />
        ))}
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function CompanyPage() {
  const params = useParams<{ ticker: string }>();
  const ticker = (params?.ticker ?? '').toUpperCase();

  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<CompanyData | null>(null);
  const [edgarJob, setEdgarJob] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  // Incrementing this triggers a data re-fetch without violating the lint rule
  const [fetchKey, setFetchKey] = useState(0);

  const company = data?.company;
  const subsidiaries = data?.subsidiaries ?? [];
  const timeline = data?.timeline ?? [];
  const jurisdictionData = buildJurisdictionData(subsidiaries);

  // Year-filtered subsidiaries for the table
  const tableSubsidiaries = selectedYear
    ? subsidiaries.filter((s) => {
        const firstYear = s.time_in ? parseInt(s.time_in.slice(0, 4), 10) : 0;
        const lastYear = s.time_out ? parseInt(s.time_out.slice(0, 4), 10) : 9999;
        return firstYear <= selectedYear && lastYear >= selectedYear;
      })
    : subsidiaries;

  // All data-fetching lives here so setState is called from async callbacks,
  // not synchronously in the effect body — satisfies react-hooks/set-state-in-effect
  useEffect(() => {
    if (!ticker) return;

    const controller = new AbortController();
    const { signal } = controller;

    async function run() {
      setLoading(true);
      setError(null);
      setData(null);
      setEdgarJob(null);

      try {
        const companyRes = await fetch(`${BASE_URL}/api/company/${encodeURIComponent(ticker)}`, { signal });

        if (companyRes.status === 404) {
          try {
            const edgarRes = await fetch(`${BASE_URL}/api/edgar/fetch`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ query: ticker }),
              signal,
            });
            if (edgarRes.ok) {
              const json = await edgarRes.json() as { jobId?: string };
              setEdgarJob(json.jobId ?? 'pending');
            } else {
              setError(`Company "${ticker}" not found in our database and could not be fetched from EDGAR.`);
            }
          } catch (e) {
            if ((e as Error).name !== 'AbortError') {
              setError(`Company "${ticker}" not found.`);
            }
          }
          setLoading(false);
          return;
        }

        if (!companyRes.ok) throw new Error(`Failed to load company (${companyRes.status})`);

        const [companyData, subsidiariesRes, timelineRes] = await Promise.all([
          companyRes.json(),
          fetch(`${BASE_URL}/api/company/${encodeURIComponent(ticker)}/subsidiaries`, { signal }),
          fetch(`${BASE_URL}/api/company/${encodeURIComponent(ticker)}/timeline`, { signal }),
        ]);

        const [subsidiariesData, timelineData] = await Promise.all([
          (subsidiariesRes as Response).ok ? (subsidiariesRes as Response).json() : Promise.resolve([]),
          (timelineRes as Response).ok ? (timelineRes as Response).json() : Promise.resolve([]),
        ]);

        setData({
          company: companyData as Company,
          subsidiaries: subsidiariesData as Subsidiary[],
          timeline: timelineData as TimelineEntry[],
        });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError(err instanceof Error ? err.message : 'Failed to load company data');
        }
      } finally {
        setLoading(false);
      }
    }

    void run();
    return () => controller.abort();
  }, [ticker, fetchKey]);

  const handleEdgarDone = useCallback(() => {
    setEdgarJob(null);
    setFetchKey((k) => k + 1);
  }, []);

  const handleYearClick = useCallback((year: number) => {
    setSelectedYear(year || null);
  }, []);

  const latestFilingYear = company?.latest_filing
    ? company.latest_filing.slice(0, 4)
    : '—';

  // ── Render: hard error (no EDGAR fallback running) ──
  if (error && !loading && !edgarJob) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="glass-card rounded-2xl p-8 max-w-md w-full text-center">
          <AlertCircle className="w-10 h-10 text-rose-400 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-white mb-2">Failed to Load</h2>
          <p className="text-white/50 text-sm mb-5">{error}</p>
          <button
            onClick={() => setFetchKey((k) => k + 1)}
            className="px-5 py-2 rounded-full bg-[#da7756] text-white text-sm font-semibold hover:bg-[#c9674a] transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen px-4 py-8 max-w-7xl mx-auto space-y-8">

      {/* Back nav */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white/70 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to search
      </Link>

      {/* EDGAR Banner */}
      {edgarJob && (
        <EDGARBanner jobId={edgarJob} onDone={handleEdgarDone} />
      )}

      {/* ── Header ── */}
      {loading ? <HeaderSkeleton /> : company && (
        <section className="space-y-4">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight mb-2">
              {company.name}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#da7756]/15 border border-[#da7756]/30 text-[#da7756] mono text-xs font-bold tracking-widest">
                {company.ticker}
              </span>
              <span className="text-white/35 mono text-xs">CIK: {company.cik}</span>
              {company.sector && (
                <span className="text-white/40 text-xs">{company.sector}</span>
              )}
              <span className="text-white/25 text-xs">|</span>
              <span className="text-white/35 text-xs flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Coverage: 1994–2025
              </span>
              <span className="text-white/25 text-xs">|</span>
              <span className="text-white/35 text-xs">Source: SEC EDGAR Exhibit 21</span>
            </div>
          </div>

          {/* Stat cards */}
          <div className="flex gap-3 flex-wrap">
            <StatCard
              label="Total Subsidiaries"
              value={company.total_subsidiaries?.toLocaleString() ?? '—'}
              icon={Building2}
              valueClass="text-white"
            />
            <StatCard
              label="Active"
              value={company.active_count?.toLocaleString() ?? '—'}
              icon={CheckCircle2}
              valueClass="text-emerald-400"
            />
            <StatCard
              label="Countries"
              value={company.country_count?.toLocaleString() ?? '—'}
              icon={Globe2}
              valueClass="text-white"
            />
            <StatCard
              label="Latest Filing"
              value={latestFilingYear}
              icon={Calendar}
              valueClass="text-[#da7756]"
            />
          </div>
        </section>
      )}

      {/* ── Tab navigation ── */}
      <TabBar active={tab} onChange={setTab} />

      {/* ── Tab content ── */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <SubsidiaryTable subsidiaries={tableSubsidiaries} loading={loading} />
          {!loading && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <JurisdictionChart data={jurisdictionData} />
              <FilingTimeline
                data={timeline}
                selectedYear={selectedYear}
                onYearClick={handleYearClick}
              />
            </div>
          )}
        </div>
      )}

      {tab === 'graph' && <ComingSoonTab label="Subsidiary Graph" />}
      {tab === 'changes' && <ComingSoonTab label="Year-over-Year Changes" />}
      {tab === 'ai-analyst' && <ComingSoonTab label="AI Analyst" />}
    </main>
  );
}
