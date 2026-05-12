"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ArrowUp, Sparkles, Lock } from "lucide-react";
import Link from "next/link";

// ── Types ─────────────────────────────────────────────────────────────────────

interface Citation {
  label: string; // e.g. "Exhibit 21, 2022 filing"
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
}

interface AIChatProps {
  ticker: string;
  companyName: string;
  /** If undefined, we optimistically assume pro (API call will gate it). */
  plan?: "free" | "pro" | "team" | "enterprise";
}

// ── Starter chips ─────────────────────────────────────────────────────────────

const STARTER_QUESTIONS = [
  "What changed in the last 5 years?",
  "Which jurisdictions expanded recently?",
  "Are there any offshore entities?",
] as const;

// ── Thinking indicator ────────────────────────────────────────────────────────

function ThinkingDots() {
  return (
    <span className="inline-flex items-center gap-1" aria-label="Thinking">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-white/40"
          style={{
            animation: "thinkingPulse 1.2s ease-in-out infinite",
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </span>
  );
}

// ── Single message bubble ─────────────────────────────────────────────────────

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div
          className="max-w-[80%] rounded-2xl rounded-tr-sm px-4 py-3 text-sm text-white"
          style={{
            background: "linear-gradient(135deg, #da7756, #c4623d)",
            boxShadow: "0 2px 12px oklch(0.65 0.15 35 / 30%)",
          }}
        >
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="max-w-[85%]">
        {/* AI icon + bubble */}
        <div className="flex items-start gap-2.5">
          <div
            className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
            style={{
              background: "oklch(0.65 0.15 35 / 15%)",
              border: "1px solid oklch(0.65 0.15 35 / 25%)",
            }}
          >
            <Sparkles className="h-3 w-3" style={{ color: "#da7756" }} strokeWidth={2} />
          </div>
          <div
            className="glass-card flex-1 rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed text-white/90"
            style={{ boxShadow: "none" }}
          >
            {message.content}
          </div>
        </div>

        {/* Citations */}
        {message.citations && message.citations.length > 0 && (
          <div className="ml-8.5 mt-1.5 flex flex-wrap gap-1.5">
            {message.citations.map((c, idx) => (
              <span
                key={idx}
                className="mono rounded-md border border-white/8 bg-white/4 px-2 py-0.5 text-[10px] text-white/35"
              >
                Source: {c.label}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Pro gate ──────────────────────────────────────────────────────────────────

function ProGate() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-10 text-center">
      <div
        className="flex h-12 w-12 items-center justify-center rounded-2xl"
        style={{
          background: "oklch(0.65 0.15 35 / 10%)",
          border: "1px solid oklch(0.65 0.15 35 / 20%)",
        }}
      >
        <Lock className="h-5 w-5" style={{ color: "#da7756" }} strokeWidth={1.75} />
      </div>
      <div>
        <p className="text-sm font-semibold text-white">AI Analyst is a Pro feature</p>
        <p className="mt-1 text-xs text-white/45">
          Ask unlimited questions grounded in SEC filing data.
        </p>
      </div>
      <Link
        href="/pricing"
        className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-all active:scale-95"
        style={{
          background: "linear-gradient(135deg, #da7756, #c4623d)",
          boxShadow: "0 2px 12px oklch(0.65 0.15 35 / 35%)",
        }}
      >
        Upgrade to Pro
      </Link>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function AIChat({ ticker, companyName, plan }: AIChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const isFree = plan === "free";

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = useCallback(
    async (question: string) => {
      const trimmed = question.trim();
      if (!trimmed || loading) return;

      const userMsg: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content: trimmed,
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setLoading(true);

      try {
        const res = await fetch(`/api/companies/${ticker}/ask`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: trimmed }),
        });

        if (!res.ok) {
          throw new Error(`Server error ${res.status}`);
        }

        const data = (await res.json()) as {
          answer: string;
          citations?: { label: string }[];
        };

        const aiMsg: Message = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.answer ?? "No response received.",
          citations: data.citations ?? [],
        };

        setMessages((prev) => [...prev, aiMsg]);
      } catch (err) {
        const errMsg: Message = {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            err instanceof Error
              ? `Error: ${err.message}`
              : "Something went wrong. Please try again.",
        };
        setMessages((prev) => [...prev, errMsg]);
      } finally {
        setLoading(false);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    },
    [ticker, loading]
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  }

  function handleStarterClick(q: string) {
    void sendMessage(q);
  }

  const hasMessages = messages.length > 0;

  return (
    <>
      {/* Keyframe injection */}
      <style>{`
        @keyframes thinkingPulse {
          0%, 80%, 100% { opacity: 0.2; transform: scale(0.9); }
          40%            { opacity: 1;   transform: scale(1.1); }
        }
      `}</style>

      <div className="glass-card flex flex-col rounded-2xl overflow-hidden">
        {/* Header */}
        <div
          className="flex items-center gap-3 border-b px-5 py-4"
          style={{ borderColor: "oklch(1 0 0 / 8%)" }}
        >
          <div
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{
              background: "oklch(0.65 0.15 35 / 12%)",
              border: "1px solid oklch(0.65 0.15 35 / 22%)",
            }}
          >
            <Sparkles className="h-4 w-4" style={{ color: "#da7756" }} strokeWidth={2} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white">AI Analyst</p>
            <p className="truncate text-xs text-white/40">{companyName} · {ticker}</p>
          </div>
          {!isFree && (
            <span
              className="mono rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider"
              style={{
                color: "#da7756",
                background: "oklch(0.65 0.15 35 / 12%)",
                border: "1px solid oklch(0.65 0.15 35 / 22%)",
              }}
            >
              PRO
            </span>
          )}
        </div>

        {/* Body */}
        <div className="flex flex-col flex-1 min-h-0">
          {isFree ? (
            <ProGate />
          ) : (
            <>
              {/* Messages scroll area */}
              <div
                ref={scrollContainerRef}
                className="flex-1 overflow-y-auto px-4 py-4 max-h-96"
                style={{ scrollbarWidth: "thin" }}
              >
                {!hasMessages && !loading && (
                  <div className="flex flex-col items-center gap-6 pt-6 pb-2 text-center">
                    <div>
                      <p className="text-sm font-medium text-white/70">
                        Ask anything about {companyName}&apos;s subsidiary structure
                      </p>
                      <p className="mt-1 text-xs text-white/35">
                        Grounded in 30 years of SEC EDGAR filings
                      </p>
                    </div>
                    {/* Starter chips */}
                    <div className="flex flex-col gap-2 w-full max-w-sm">
                      {STARTER_QUESTIONS.map((q) => (
                        <button
                          key={q}
                          onClick={() => handleStarterClick(q)}
                          className="rounded-xl border border-white/10 bg-white/4 px-4 py-2.5 text-left text-sm text-white/60 transition-all hover:border-[#da7756]/30 hover:bg-[#da7756]/6 hover:text-white/80 active:scale-[0.98]"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Message list */}
                <div className="flex flex-col gap-4">
                  {messages.map((msg) => (
                    <MessageBubble key={msg.id} message={msg} />
                  ))}

                  {/* Thinking indicator */}
                  {loading && (
                    <div className="flex justify-start">
                      <div className="flex items-start gap-2.5">
                        <div
                          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                          style={{
                            background: "oklch(0.65 0.15 35 / 15%)",
                            border: "1px solid oklch(0.65 0.15 35 / 25%)",
                          }}
                        >
                          <Sparkles
                            className="h-3 w-3"
                            style={{ color: "#da7756" }}
                            strokeWidth={2}
                          />
                        </div>
                        <div
                          className="glass-card rounded-2xl rounded-tl-sm px-4 py-3"
                          style={{ boxShadow: "none" }}
                        >
                          <ThinkingDots />
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Rate limit notice */}
              <div
                className="px-5 pt-1 pb-0"
              >
                <p className="text-[10px] text-white/25 text-right">
                  20 questions per day on Pro plan
                </p>
              </div>

              {/* Input area */}
              <div
                className="border-t px-4 py-3"
                style={{ borderColor: "oklch(1 0 0 / 8%)" }}
              >
                <form onSubmit={handleSubmit} className="flex items-end gap-2">
                  <div
                    className="glass flex flex-1 items-end gap-2 rounded-xl px-4 py-2.5"
                    style={{ minHeight: "44px" }}
                  >
                    <textarea
                      ref={inputRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={`Ask about subsidiaries, acquisitions, jurisdictions…`}
                      rows={1}
                      disabled={loading}
                      className="flex-1 resize-none bg-transparent text-sm text-white placeholder:text-white/30 focus:outline-none disabled:opacity-50"
                      style={{
                        maxHeight: "120px",
                        overflowY: "auto",
                        lineHeight: "1.5",
                      }}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    style={{
                      background: "linear-gradient(135deg, #da7756, #c4623d)",
                      boxShadow: input.trim() ? "0 2px 12px oklch(0.65 0.15 35 / 35%)" : "none",
                    }}
                    aria-label="Send message"
                  >
                    <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
