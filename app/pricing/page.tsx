"use client";

import Link from "next/link";
import { Check, ArrowRight, Zap, Building2, Shield, Star } from "lucide-react";
import Navbar from "@/components/navbar";

// ── Types ─────────────────────────────────────────────────────────────────────

interface PricingFeature {
  text: string;
}

interface PricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  annualNote?: string;
  description: string;
  features: PricingFeature[];
  cta: string;
  ctaHref: string;
  ctaExternal?: boolean;
  highlighted: boolean;
  badge?: string;
  icon: React.ElementType;
}

// ── Plan data ─────────────────────────────────────────────────────────────────

const PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "/month",
    description: "Explore corporate structures at no cost.",
    features: [
      { text: "5 company lookups/month" },
      { text: "50 subsidiary rows per company" },
      { text: "Shareable links" },
    ],
    cta: "Get started free",
    ctaHref: "/auth/signup",
    highlighted: false,
    icon: Star,
  },
  {
    id: "pro",
    name: "Pro",
    price: "$99",
    period: "/month",
    annualNote: "or $990/year — Save 2 months",
    description: "Everything you need for serious corporate research.",
    features: [
      { text: "Unlimited lookups" },
      { text: "Full subsidiary table" },
      { text: "AI Analyst (20 questions/day)" },
      { text: "Change detection" },
      { text: "CSV / Excel export" },
    ],
    cta: "Start Pro",
    ctaHref: "/api/stripe/checkout?plan=pro",
    highlighted: true,
    badge: "Most popular",
    icon: Zap,
  },
  {
    id: "team",
    name: "Team",
    price: "$499",
    period: "/month",
    description: "Collaborate across your research or compliance team.",
    features: [
      { text: "Everything in Pro" },
      { text: "5 seats" },
      { text: "API access" },
      { text: "Priority support" },
    ],
    cta: "Contact us",
    ctaHref: "mailto:support@apexaiflow.com?subject=Corp Intel Team Plan",
    ctaExternal: true,
    highlighted: false,
    icon: Building2,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "$2,000",
    period: "/month",
    description: "Custom data, compliance reports, and a dedicated SLA.",
    features: [
      { text: "Everything in Team" },
      { text: "Unlimited seats" },
      { text: "Compliance reports" },
      { text: "SLA guarantee" },
      { text: "Custom data ingestion" },
    ],
    cta: "Contact us",
    ctaHref: "mailto:support@apexaiflow.com?subject=Corp Intel Enterprise Plan",
    ctaExternal: true,
    highlighted: false,
    icon: Shield,
  },
];

// ── FAQ data ──────────────────────────────────────────────────────────────────

const FAQS = [
  {
    q: "How fresh is the data?",
    a: "We ingest the latest SEC EDGAR filings daily. Exhibit 21 data reflects the most recent annual report filed by each company, typically within 24 hours of SEC acceptance.",
  },
  {
    q: "What export formats are available?",
    a: "Pro and above plans support CSV and Excel (.xlsx) exports of the full subsidiary table, including jurisdiction, time-in/time-out, and status columns.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Cancel from your account settings at any time. Your plan stays active until the end of the current billing period — no prorated refunds, no hidden fees.",
  },
];

// ── Plan card ─────────────────────────────────────────────────────────────────

function PlanCard({ plan }: { plan: PricingPlan }) {
  const Icon = plan.icon;

  return (
    <div
      className="glass-card relative flex flex-col rounded-2xl p-6"
      style={
        plan.highlighted
          ? {
              border: "1px solid oklch(0.65 0.15 35 / 50%)",
              boxShadow:
                "0 0 0 1px oklch(0.65 0.15 35 / 20%), 0 8px 40px oklch(0 0 0 / 40%), 0 0 40px oklch(0.65 0.15 35 / 12%)",
            }
          : undefined
      }
    >
      {/* Most popular badge */}
      {plan.badge && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white"
            style={{
              background: "linear-gradient(135deg, #da7756, #c4623d)",
              boxShadow: "0 2px 12px oklch(0.65 0.15 35 / 40%)",
            }}
          >
            <Zap className="h-3 w-3" strokeWidth={2.5} />
            {plan.badge}
          </span>
        </div>
      )}

      {/* Icon + Name */}
      <div className="mb-4 flex items-center gap-3">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-xl"
          style={{
            background: plan.highlighted
              ? "oklch(0.65 0.15 35 / 15%)"
              : "oklch(1 0 0 / 6%)",
            border: plan.highlighted
              ? "1px solid oklch(0.65 0.15 35 / 28%)"
              : "1px solid oklch(1 0 0 / 10%)",
          }}
        >
          <Icon
            className="h-4 w-4"
            style={{ color: plan.highlighted ? "#da7756" : "rgba(255,255,255,0.5)" }}
            strokeWidth={1.75}
          />
        </div>
        <span className="text-base font-bold text-white">{plan.name}</span>
      </div>

      {/* Price */}
      <div className="mb-1">
        <span
          className="text-4xl font-extrabold tracking-tight"
          style={{ color: plan.highlighted ? "#da7756" : "white" }}
        >
          {plan.price}
        </span>
        <span className="ml-1 text-sm text-white/40">{plan.period}</span>
      </div>

      {/* Annual note */}
      {plan.annualNote && (
        <p className="mb-3 text-xs text-white/35">{plan.annualNote}</p>
      )}

      {/* Description */}
      <p className="mb-5 text-sm leading-relaxed text-white/45">{plan.description}</p>

      {/* Divider */}
      <div className="mb-5 h-px bg-white/6" />

      {/* Features */}
      <ul className="mb-6 flex flex-1 flex-col gap-2.5">
        {plan.features.map((f) => (
          <li key={f.text} className="flex items-start gap-2.5">
            <Check
              className="mt-0.5 h-4 w-4 shrink-0"
              style={{ color: plan.highlighted ? "#da7756" : "rgba(255,255,255,0.4)" }}
              strokeWidth={2.5}
            />
            <span className="text-sm text-white/65">{f.text}</span>
          </li>
        ))}
      </ul>

      {/* CTA */}
      {plan.highlighted ? (
        <a
          href={plan.ctaHref}
          className="flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-all active:scale-95"
          style={{
            background: "linear-gradient(135deg, #da7756, #c4623d)",
            boxShadow: "0 4px 20px oklch(0.65 0.15 35 / 40%)",
          }}
        >
          {plan.cta}
          <ArrowRight className="h-4 w-4" strokeWidth={2} />
        </a>
      ) : plan.ctaExternal ? (
        <a
          href={plan.ctaHref}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/5 px-5 py-3 text-sm font-medium text-white/70 transition-all hover:border-white/20 hover:bg-white/8 hover:text-white active:scale-95"
        >
          {plan.cta}
        </a>
      ) : (
        <Link
          href={plan.ctaHref}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/5 px-5 py-3 text-sm font-medium text-white/70 transition-all hover:border-white/20 hover:bg-white/8 hover:text-white active:scale-95"
        >
          {plan.cta}
        </Link>
      )}
    </div>
  );
}

// ── FAQ item ──────────────────────────────────────────────────────────────────

function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <div className="glass-card rounded-2xl px-6 py-5">
      <p className="mb-2 text-sm font-semibold text-white">{q}</p>
      <p className="text-sm leading-relaxed text-white/45">{a}</p>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function PricingPage() {
  return (
    <main className="relative flex min-h-screen flex-col">
      {/* Background */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background: `
            radial-gradient(ellipse 80% 50% at 50% -10%, oklch(0.65 0.15 35 / 14%) 0%, transparent 60%),
            radial-gradient(ellipse 50% 35% at 85% 85%, oklch(0.55 0.18 280 / 8%) 0%, transparent 55%),
            oklch(0.10 0.01 260)
          `,
        }}
      />

      <Navbar />

      <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-16">
        {/* Header */}
        <div className="mb-14 text-center">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-white/50 backdrop-blur-md">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: "#da7756", boxShadow: "0 0 6px #da7756" }}
            />
            Pricing
          </span>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            <span className="gradient-text">Simple, transparent</span>
            <br />
            <span className="text-white">pricing</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base text-white/40">
            Start free. Upgrade when your research demands it. Cancel anytime.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>

        {/* Custom Report section */}
        <div className="mt-16">
          <div
            className="glass-card relative overflow-hidden rounded-2xl p-8 text-center sm:p-10"
            style={{
              background:
                "linear-gradient(135deg, oklch(1 0 0 / 5%) 0%, oklch(0.65 0.15 35 / 6%) 100%)",
            }}
          >
            {/* Decorative glow */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10"
              style={{
                background:
                  "radial-gradient(ellipse 60% 80% at 50% 120%, oklch(0.65 0.15 35 / 15%) 0%, transparent 70%)",
              }}
            />

            <div
              className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl"
              style={{
                background: "oklch(0.65 0.15 35 / 12%)",
                border: "1px solid oklch(0.65 0.15 35 / 25%)",
              }}
            >
              <Shield className="h-5 w-5" style={{ color: "#da7756" }} strokeWidth={1.75} />
            </div>

            <h2 className="mb-2 text-xl font-bold text-white">
              Request a Custom Report
            </h2>
            <p className="mx-auto mb-2 max-w-sm text-sm text-white/45">
              Get a full subsidiary analysis for any company — jurisdiction breakdown,
              timeline of changes, and AI-generated insights.
            </p>
            <p className="mb-6 text-2xl font-extrabold" style={{ color: "#da7756" }}>
              $199{" "}
              <span className="text-sm font-normal text-white/35">flat</span>
            </p>

            <a
              href="/api/stripe/checkout?plan=custom-report"
              className="inline-flex items-center gap-2 rounded-xl px-7 py-3 text-sm font-semibold text-white transition-all active:scale-95"
              style={{
                background: "linear-gradient(135deg, #da7756, #c4623d)",
                boxShadow: "0 4px 20px oklch(0.65 0.15 35 / 40%)",
              }}
            >
              Request now
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </a>
          </div>
        </div>

        {/* FAQ section */}
        <div className="mt-20">
          <h2 className="mb-8 text-center text-2xl font-bold text-white">
            Frequently asked questions
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FAQS.map((faq) => (
              <FaqItem key={faq.q} q={faq.q} a={faq.a} />
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <p className="text-sm text-white/30">
            Questions?{" "}
            <a
              href="mailto:support@apexaiflow.com"
              className="underline underline-offset-2 transition-colors hover:text-white/60"
              style={{ color: "#da7756" }}
            >
              Email us
            </a>{" "}
            and we&apos;ll respond within one business day.
          </p>
        </div>
      </div>
    </main>
  );
}
