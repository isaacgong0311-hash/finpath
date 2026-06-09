# FinPath — AI-Powered Financial Coaching for Everyone

**[Live Demo](https://finpath-three.vercel.app)** · [STEMinate Hacks 2026](https://steminate.devpost.com)

> Free, private, instant financial coaching — a real engine that computes your debt payoff to the dollar, paired with an AI coach that explains it in plain English.

---

## The idea

37% of Americans can't cover a $400 emergency. Personalized financial advice costs $150–300/hour. FinPath closes that gap.

The core insight is a **separation of concerns most "AI finance" tools get wrong**:

> **The engine computes. The AI coaches.**

A deterministic TypeScript engine calculates every number you see — health score, debt payoff simulation, emergency fund timeline. The LLM's only job is to explain those results in warm, plain English. This means the math is always correct, reproducible, and auditable.

---

## Features

| Feature | How it works |
|---|---|
| **Financial Health Score** | 0–100 from a transparent rubric: savings rate (30 pts), debt burden (25), housing cost (20), emergency cushion (25). Every sub-score is shown. No black box. |
| **Debt Payoff Simulation** | Month-by-month amortization comparing avalanche (highest APR first) vs snowball (lowest balance first). Shows total interest, months-to-freedom, and exactly how much interest the recommended strategy saves. |
| **Interactive Planner** | Drag a slider to model paying more or less per month — the full simulation reruns live. |
| **SVG Payoff Chart** | Hand-built (no charting library) line chart of both strategies' balance curves over time. |
| **Emergency Fund Timeline** | Projects months-to-goal for 3-month and 6-month targets from your current surplus. |
| **AI Coaching Narrative** | Groq + LLaMA 3.3 70B streams a grounded coaching response — where you stand, your #1 move, the save-vs-pay-debt tension, and 3 concrete actions. It is explicitly instructed never to recompute or contradict the engine. |
| **AI Chat** | Follow-up Q&A panel grounded in your specific computed context. |
| **Demo Mode** | No API key? The entire computed plan still runs accurately. Only the AI narrative falls back to a realistic mock. |

---

## Tech stack

- **Next.js 14** (App Router) + TypeScript
- **Groq API** (LLaMA 3.3 70B) for streaming AI coaching
- **Tailwind CSS** + custom design system (parchment × terminal × green)
- `lib/finance.ts` — pure isomorphic TypeScript, zero dependencies, zero LLM

---

## Quick start

```bash
git clone https://github.com/isaacgong0311-hash/finpath.git
cd finpath
npm install
```

Copy the env file and add your Groq key (free at [console.groq.com](https://console.groq.com)):

```bash
cp .env.local.example .env.local
# edit .env.local and set GROQ_API_KEY=your_key_here
```

Run the dev server:

```bash
npm run dev
# open http://localhost:3000
```

**No API key?** The app runs in Demo Mode — the computed plan is fully accurate, AI coaching uses realistic mock responses.

---

## Project structure

```
lib/
  finance.ts      ← the deterministic engine (health score, debt sim, emergency plan)
  groq.ts         ← Groq client with graceful mock fallback
  types.ts        ← shared TypeScript types
app/
  page.tsx        ← hero, form, results layout
  api/
    analyze/      ← computes plan + streams Groq coaching narrative
    chat/         ← contextual follow-up Q&A
components/
  BudgetForm      ← income/expenses/debts input with live % bars
  AnalysisPanel   ← streaming AI terminal
  FinancialPlan   ← computed dashboard (renders instantly, no LLM wait)
  ScoreBreakdown  ← animated gauge + transparent sub-scores
  DebtComparison  ← interactive slider + strategy cards
  PayoffChart     ← hand-built SVG line chart
  EmergencyTimeline
  ChatPanel
```

---

## Why the engine-first approach matters

Most hackathon "AI finance" tools are a single LLM call that hallucinates your debt math — the one thing you cannot get wrong when someone's rent is on the line. FinPath inverts that: a real engine computes exact numbers, and the AI does what it's genuinely good at — meeting you where you are and explaining what to do next.

---

*Built in 72 hours for STEMinate Hacks 2026 by Isaac Gong*
