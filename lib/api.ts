import axios from "axios";
import type {
  Company,
  Subsidiary,
  SearchResult,
  TimelineEntry,
  ChangeResult,
  GraphData,
  User,
} from "./types";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const client = axios.create({
  baseURL: BASE_URL,
});

// Attach JWT from localStorage on every request (browser only)
client.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// --- Search ---

export async function searchCompanies(q: string): Promise<SearchResult[]> {
  const { data } = await client.get<SearchResult[]>("/api/search", {
    params: { q },
  });
  return data;
}

// --- Company ---

export async function getCompany(ticker: string): Promise<Company> {
  const { data } = await client.get<Company>(`/api/companies/${ticker}`);
  return data;
}

// --- Subsidiaries ---

export interface SubsidiaryParams {
  limit?: number;
  offset?: number;
  status?: string;
  confidence?: string;
}

export async function getSubsidiaries(
  ticker: string,
  params?: SubsidiaryParams
): Promise<Subsidiary[]> {
  const { data } = await client.get<Subsidiary[]>(
    `/api/companies/${ticker}/subsidiaries`,
    { params }
  );
  return data;
}

// --- Timeline ---

export async function getTimeline(ticker: string): Promise<TimelineEntry[]> {
  const { data } = await client.get<TimelineEntry[]>(
    `/api/companies/${ticker}/timeline`
  );
  return data;
}

// --- Changes ---

export async function getChanges(
  ticker: string,
  from: number,
  to: number
): Promise<ChangeResult> {
  const { data } = await client.get<ChangeResult>(
    `/api/companies/${ticker}/changes`,
    { params: { from, to } }
  );
  return data;
}

// --- Graph ---

export async function getGraph(ticker: string): Promise<GraphData> {
  const { data } = await client.get<GraphData>(
    `/api/companies/${ticker}/graph`
  );
  return data;
}

// --- AI ---

export async function askAI(
  ticker: string,
  question: string
): Promise<{ answer: string }> {
  const { data } = await client.post<{ answer: string }>(
    `/api/companies/${ticker}/ask`,
    { question }
  );
  return data;
}

// --- Fetch / Jobs ---

export async function triggerFetch(
  ticker: string
): Promise<{ job_id: string }> {
  const { data } = await client.post<{ job_id: string }>(
    `/api/companies/${ticker}/fetch`
  );
  return data;
}

export async function getFetchStatus(
  jobId: string
): Promise<{ job_id: string; status: string; progress?: number }> {
  const { data } = await client.get(`/api/fetch-status/${jobId}`);
  return data;
}

// --- Auth ---

export async function loginUser(
  email: string,
  password: string
): Promise<{ access_token: string; token_type: string; user: User }> {
  const { data } = await client.post<{
    access_token: string;
    token_type: string;
    user: User;
  }>("/api/auth/login", { email, password });
  return data;
}

export async function registerUser(
  email: string,
  password: string
): Promise<{ access_token: string; token_type: string; user: User }> {
  const { data } = await client.post<{
    access_token: string;
    token_type: string;
    user: User;
  }>("/api/auth/register", { email, password });
  return data;
}
