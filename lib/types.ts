export interface Company {
  id: number;
  ticker: string;
  cik: string;
  name: string;
  sector: string;
  total_subsidiaries: number;
  active_count: number;
  country_count: number;
  latest_filing: string;
}

export interface Subsidiary {
  id: number;
  name: string;
  jurisdiction: string;
  time_in: string;
  time_out: string | null;
  status: string;
  confidence: string;
  type: string;
}

export interface SearchResult {
  ticker: string;
  name: string;
  cik: string;
  total_subsidiaries: number;
}

export interface TimelineEntry {
  year: number;
  count: number;
}

export interface ChangeResult {
  added: Subsidiary[];
  removed: Subsidiary[];
  new_jurisdictions: string[];
  exited_jurisdictions: string[];
}

export interface GraphNode {
  id: string;
  label: string;
  type: "company" | "jurisdiction" | "subsidiary";
  count?: number;
}

export interface GraphEdge {
  source: string;
  target: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface User {
  id: number;
  email: string;
  plan: "free" | "pro" | "team" | "enterprise";
}
