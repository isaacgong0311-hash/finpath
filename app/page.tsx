"use client";

import { useState, useRef, useEffect } from "react";
import BudgetForm from "@/components/BudgetForm";
import AnalysisPanel from "@/components/AnalysisPanel";
import FinancialPlan from "@/components/FinancialPlan";
import ChatPanel from "@/components/ChatPanel";
import type { BudgetData } from "@/lib/types";
import { computeAnalysis, type Analysis } from "@/lib/finance";

const STATS = [
  { num: "37%",    label: "Can't cover a $400 emergency" },
  { num: "$29B",   label: "Lost to preventable mistakes/yr" },
  { num: "1 in 3", label: "Adults have no budget" },
  { num: "$0",     label: "Cost to use FinPath" },
];

export default function Home() {
  const [narrative, setNarrative] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [plan, setPlan] = useState<Analysis | null>(null);
  const [debts, setDebts] = useState<BudgetData["debts"]>([]);
  const [budgetContext, setBudgetContext] = useState("");
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoSignal, setDemoSignal] = useState(0);
  const [linkCopied, setLinkCopied] = useState(false);
  const [savedData, setSavedData] = useState<BudgetData | null>(null);
  const planRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLElement>(null);

  // On mount: load from shared URL first, then fall back to localStorage.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get("data");
    if (encoded) {
      try {
        const data: BudgetData = JSON.parse(decodeURIComponent(atob(encoded)));
        handleBudgetSubmit(data);
        return;
      } catch { /* malformed — fall through */ }
    }
    try {
      const stored = localStorage.getItem("finpath_last");
      if (stored) setSavedData(JSON.parse(stored));
    } catch { /* storage unavailable */ }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Once the computed plan renders, scroll it into view so it's never missed
  // below the tall form + streaming terminal.
  useEffect(() => {
    if (plan) {
      const t = setTimeout(
        () => planRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        180
      );
      return () => clearTimeout(t);
    }
  }, [plan]);

  function copyShareLink() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    });
  }

  async function handleBudgetSubmit(data: BudgetData) {
    // Persist to localStorage and encode into URL for sharing/bookmarking.
    try {
      localStorage.setItem("finpath_last", JSON.stringify(data));
      const encoded = btoa(encodeURIComponent(JSON.stringify(data)));
      const url = new URL(window.location.href);
      url.searchParams.set("data", encoded);
      window.history.replaceState({}, "", url.toString());
    } catch { /* storage or encoding unavailable */ }
    setSavedData(null); // dismiss the resume banner once they've submitted
    // 1. Compute everything deterministically — instant, correct, no LLM.
    const computed = computeAnalysis(data);
    setPlan(computed);
    setDebts(data.debts);

    setNarrative("");
    setStreaming(true);
    setHasAnalyzed(true);

    const ctx = `Income: $${data.monthlyIncome}/mo. Savings: $${data.currentSavings ?? 0}. ` +
      `Health score: ${computed.health.score}/100 (${computed.health.label}). ` +
      `Surplus: $${Math.round(computed.totals.surplus)}/mo. ` +
      (computed.comparison
        ? `Debts: ${data.debts.map((d) => `${d.name} $${d.balance} @ ${d.interestRate}%`).join(", ")}. ` +
          `Recommended: ${computed.comparison.recommended}, saves $${Math.round(computed.comparison.interestSaved)} interest.`
        : "No debts.");
    setBudgetContext(ctx);

    // 2. Ask the AI to coach on top of the computed numbers.
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Analysis failed");

      const mode = res.headers.get("X-Analysis-Mode");
      if (mode === "mock") setIsDemoMode(true);

      const reader = res.body!.getReader();
      const dec = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setNarrative(acc);
      }
    } catch {
      setNarrative("The AI coach is unavailable, but your computed plan below is fully accurate.");
    } finally {
      setStreaming(false);
    }
  }

  function handleReanalyze() {
    setNarrative("");
    setPlan(null);
    setHasAnalyzed(false);
    setIsDemoMode(false);
    setBudgetContext("");
    setSavedData(null);
    try { localStorage.removeItem("finpath_last"); } catch { /* ok */ }
    // Clear the shared-plan URL param so a fresh analysis doesn't re-trigger.
    const url = new URL(window.location.href);
    url.searchParams.delete("data");
    window.history.replaceState({}, "", url.toString());
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      {/* Nav */}
      <nav className="fp-nav">
        <span className="fp-nav-logo">Fin<span>Path</span></span>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {hasAnalyzed && !streaming && (
            <>
              <button onClick={copyShareLink} className="fp-btn-ghost">
                {linkCopied ? "✓ Copied!" : "⎘ Share plan"}
              </button>
              <button onClick={handleReanalyze} className="fp-btn-ghost">↺ New analysis</button>
            </>
          )}
          <span className="fp-nav-badge">AI Financial Coach · Free</span>
        </div>
      </nav>

      {isDemoMode && (
        <div className="fp-demo-banner">
          ◆ DEMO MODE — AI coaching uses mock responses. Your computed plan is still 100% accurate. Add GROQ_API_KEY for live coaching.
        </div>
      )}

      {savedData && !hasAnalyzed && (
        <div className="fp-resume-banner">
          <span>◈ You have a saved plan from your last visit.</span>
          <button
            className="fp-resume-btn"
            onClick={() => { handleBudgetSubmit(savedData); setSavedData(null); }}
          >
            Resume →
          </button>
          <button className="fp-resume-dismiss" onClick={() => setSavedData(null)}>✕</button>
        </div>
      )}

      {/* Hero */}
      <section className="fp-hero">
        <div className="fp-eyebrow">
          <div className="fp-eyebrow-line" />
          <span className="fp-eyebrow-text">STEMinate Hacks 2026 · Social Good + AI</span>
          <div className="fp-eyebrow-line" />
        </div>
        <h1 className="fp-hero-h1">
          The financial coach<br /><em>everyone deserves.</em>
        </h1>
        <p className="fp-hero-sub">
          A real financial engine that simulates your debt payoff to the dollar —
          paired with an AI coach that explains it in plain English. Free, private, instant.
        </p>

        {/* Primary CTAs */}
        <div className="fp-hero-cta-row">
          <button
            className="fp-hero-cta primary"
            onClick={() => setDemoSignal((n) => n + 1)}
            disabled={streaming}
          >
            ▶ See a live example
          </button>
          <button
            className="fp-hero-cta ghost"
            onClick={() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
          >
            Enter my own budget ↓
          </button>
        </div>

        <div className="fp-stat-bar">
          {STATS.map((s) => (
            <div key={s.label} className="fp-stat">
              <span className="fp-stat-num">{s.num}</span>
              <span className="fp-stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* How it works — 3 steps */}
      <section className="fp-steps">
        {[
          { n: "1", t: "Enter your budget", d: "Income, expenses, and any debts. Or load a sample with one click." },
          { n: "2", t: "Get an instant plan", d: "A calculated health score, debt payoff strategy, and savings timeline — in seconds." },
          { n: "3", t: "Ask your AI coach", d: "Follow-up questions answered in plain English, grounded in your real numbers." },
        ].map((s, i) => (
          <div key={s.n} className="fp-step">
            <span className="fp-step-n">{s.n}</span>
            <div className="fp-step-text">
              <strong>{s.t}</strong>
              <span>{s.d}</span>
            </div>
            {i < 2 && <span className="fp-step-arrow">→</span>}
          </div>
        ))}
      </section>

      {/* Form + AI coach */}
      <main className="fp-grid" ref={formRef}>
        <BudgetForm onSubmit={handleBudgetSubmit} loading={streaming} demoSignal={demoSignal} />
        <AnalysisPanel text={narrative} streaming={streaming} hasStarted={hasAnalyzed} />
      </main>

      {/* Computed deterministic plan */}
      {plan && (
        <div className="fp-plan-wrap" ref={planRef}>
          <FinancialPlan analysis={plan} debts={debts} />
        </div>
      )}

      {/* Chat */}
      {hasAnalyzed && (
        <div className="fp-chat-wrap fp-fade-in">
          <ChatPanel context={budgetContext} />
        </div>
      )}

      {/* Footer */}
      <footer className="fp-footer">
        <span className="fp-footer-logo">Fin<span>Path</span></span>
        <span className="fp-footer-note">
          Educational financial information only. Not financial, tax, or legal advice.
          <br />
          Built for STEMinate Hacks 2026 · Engine in TypeScript · Coaching by Groq + Llama 3.3 70B
        </span>
      </footer>
    </>
  );
}
