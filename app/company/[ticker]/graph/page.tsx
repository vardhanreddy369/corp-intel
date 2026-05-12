import Link from 'next/link';
import { ChevronLeft, AlertCircle } from 'lucide-react';
import CompanyGraph from '@/components/company-graph';
import { getGraph, getCompany } from '@/lib/api';
import type { GraphData } from '@/lib/types';

// ─── Props ─────────────────────────────────────────────────────────────────────

interface PageProps {
  params: Promise<{ ticker: string }>;
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default async function GraphPage({ params }: PageProps) {
  const { ticker } = await params;
  const upperTicker = ticker.toUpperCase();

  let graphData: GraphData;
  let companyName = upperTicker;

  try {
    const [graph, company] = await Promise.allSettled([
      getGraph(upperTicker),
      getCompany(upperTicker),
    ]);

    if (graph.status === 'rejected') {
      throw new Error(
        graph.reason instanceof Error
          ? graph.reason.message
          : 'Failed to load graph data',
      );
    }

    graphData = graph.value;

    if (company.status === 'fulfilled') {
      companyName = company.value.name;
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to load graph data';

    return (
      <main className="min-h-screen px-4 py-8 max-w-7xl mx-auto space-y-6">
        <Link
          href={`/company/${upperTicker}`}
          className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white/70 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to {upperTicker}
        </Link>

        <div className="glass-card rounded-2xl p-10 flex flex-col items-center justify-center gap-4 text-center">
          <AlertCircle className="w-10 h-10 text-rose-400" />
          <p className="text-white/60 text-sm max-w-xs">{message}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-8 max-w-7xl mx-auto space-y-6">
      {/* Back link */}
      <Link
        href={`/company/${upperTicker}`}
        className="inline-flex items-center gap-1.5 text-sm text-white/40 hover:text-white/70 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to {upperTicker}
      </Link>

      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white tracking-tight">
          {companyName}
        </h1>
        <p className="text-sm text-white/40">
          Subsidiary graph — click a jurisdiction to expand its subsidiaries
        </p>
      </div>

      {/* Graph */}
      <CompanyGraph graphData={graphData} />
    </main>
  );
}
