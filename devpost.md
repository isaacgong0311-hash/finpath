# FinPath — AI-Powered Financial Coaching for Everyone

> STEMinate Hacks 2026 · Tracks: Social Good + Machine Learning / AI

---

## 🎯 The Problem

37% of Americans cannot cover a $400 emergency expense. 45 million people carry high-interest credit card debt. And yet, personalized financial guidance — the kind that could actually change those numbers — costs $150–300 per hour and is gate-kept behind wealth that most people simply don't have.

This isn't a knowledge problem. It's an **access problem.**

A single mother juggling three jobs doesn't know she's paying 26% APR on a credit card when she could call her bank and negotiate it down. A recent graduate doesn't know the avalanche debt method would save him $4,000 in interest compared to the minimum-payment treadmill he's on. A family of four doesn't know their $1,800/month grocery bill is quietly destroying their financial future.

They don't have a financial coach. But now they can.

---

## 👥 Who It Helps

- **Low- and middle-income households** who can't afford a financial advisor
- **Young adults** entering the workforce with student loans and no financial literacy foundation
- **Immigrants and first-generation Americans** navigating a financial system they were never taught
- **Anyone** who's ever thought "I know I should have a budget, but I don't know where to start"

The impact is direct and measurable: one good financial plan — knowing which debt to pay first, when to save vs. invest, how to build a 3-month emergency fund — is worth tens of thousands of dollars over a lifetime.

---

## 🤖 Why We Use AI the Way We Do

Most "AI finance" hackathon projects send the user's data to an LLM and ask it to calculate a budget, project a debt payoff, or produce a health score. That sounds impressive — until you realize LLMs are not calculators. They're next-token predictors. Ask one to amortize a $9,500 loan at 7.5% APR and it will produce a confident, fluent, plausible answer that may be wrong by hundreds of dollars.

In personal finance, a wrong number isn't a UX glitch. It's a broken promise to someone who is counting on it.

**FinPath's AI integration is intentionally constrained — and that constraint is the feature.**

The language model in FinPath does exactly one thing: it reads a set of numbers computed by a deterministic engine and explains them in plain English. It is explicitly instructed in the system prompt never to recompute, restate as tables, or contradict those numbers. The result is an AI that is always grounded, always honest about where its information comes from, and incapable of hallucinating your debt math.

This is a harder design problem than "just call GPT-4." It required building a full financial engine from scratch — correct amortization, transparent scoring rubric, avalanche vs. snowball simulation — so that the AI had something trustworthy to reason about. We believe this is what responsible AI integration looks like.

---

## ⚙️ How It Works

FinPath's core idea is a **separation of concerns that most "AI finance" tools get wrong**: we never let the language model do arithmetic. Instead:

> **The engine computes. The AI coaches.**

A deterministic **financial engine written in TypeScript** ([`lib/finance.ts`](lib/finance.ts)) calculates every number the user sees. The LLM's only job is to explain those numbers in warm, plain English. This means the math is always correct, reproducible, and auditable — and the AI does what it's actually good at.

**The deterministic engine computes:**

- A **transparent Financial Health Score** (0–100) from a published rubric — savings rate (30 pts), debt burden (25), housing cost (20), and emergency-fund coverage (25). Every sub-score is shown with the exact metric behind it. No black box.
- A **month-by-month debt payoff simulation** comparing the **avalanche** (highest-APR-first) and **snowball** (lowest-balance-first) strategies — full amortization with interest accrual, rolling freed-up minimums into the next debt. It reports months-to-debt-free, total interest, and **exactly how much interest the recommended strategy saves**.
- An **interactive payoff planner**: a slider re-runs the entire simulation live as the user models paying more or less toward debt.
- A hand-built **SVG chart** plotting both strategies' balance curves over time (no charting library).
- An **emergency-fund timeline** projecting months-to-goal for 3- and 6-month targets.

**The AI (Groq + LLaMA 3.3 70B) then coaches** — it receives the exact computed figures and streams back a short, grounded narrative: where you stand, your #1 move this month, the real save-vs-pay-off-debt tension, and three actions for this week. It is explicitly instructed never to recompute or contradict the engine.

**AI Chat** — A follow-up chat panel unlocks after analysis, answering questions ("Should I invest before paying off debt?") grounded in the user's specific computed context.

**Demo Mode** — With no API key, the AI coaching falls back to realistic mock narratives, but **the entire computed plan is still 100% accurate** because it never depended on the model.

---

## 🛠️ What We Built

| Component | Description |
|-----------|-------------|
| **`lib/finance.ts`** | **The heart of FinPath — the deterministic engine. Health-score rubric, month-by-month payoff simulation, avalanche/snowball comparison, emergency-fund projection. Pure functions, isomorphic, zero LLM.** |
| `components/FinancialPlan.tsx` | The computed dashboard — renders instantly from the engine, no waiting on AI |
| `components/ScoreBreakdown.tsx` | Animated score gauge + transparent sub-score bars |
| `components/DebtComparison.tsx` | Interactive payoff planner with live-recomputing slider and strategy cards |
| `components/PayoffChart.tsx` | Hand-built SVG line chart of both payoff strategies over time |
| `components/EmergencyTimeline.tsx` | Emergency-fund progress and timeline projections |
| `components/BudgetForm.tsx` | Income, savings, expenses with live per-category % bars; one-click demo data |
| `components/AnalysisPanel.tsx` | Streaming AI coaching terminal with copy-to-clipboard |
| `components/ChatPanel.tsx` | Contextual follow-up Q&A grounded in the computed plan |
| `app/api/analyze/route.ts` | Computes the plan server-side, then streams a Groq narrative grounded in those exact numbers |
| `lib/groq.ts` | Groq client with graceful mock fallback |

**Demo Mode:** With no API key, the AI coaching uses realistic mock narratives — but the computed plan is still fully accurate, because the numbers never came from the model.

---

## 🔮 What's Next

**Short-term (next sprint):**
- PDF export of the financial report
- "Re-analyze" button to test different scenarios (what if I cut subscriptions by $100?)
- Monthly check-in reminders via email

**Medium-term:**
- Connect to Plaid to auto-import real bank transactions instead of manual entry
- Track month-over-month progress — a dashboard showing whether the user is improving
- Community tips: anonymized benchmarks ("people in your income range typically spend X% on food")

**Long-term:**
- Localization — same tool, dozens of languages and local financial systems
- Nonprofit / social worker mode — a case management view for organizations serving financially distressed clients at scale
- Integration with 211 (national social services hotline) API to surface relevant local programs (SNAP, LIHEAP, debt relief)

---

## 💡 Why It Wins

The people who most need financial advice are the ones who can least afford it. We built the thing that should have already existed — a patient, knowledgeable, non-judgmental financial coach that is free, private, and available at 2am when you're staring at a credit card bill and don't know what to do.

And critically, **we built it to be trustworthy.** Most hackathon "AI finance" tools are a single LLM call that *hallucinates* your debt math — the one thing you absolutely cannot get wrong when someone's rent is on the line. FinPath inverts that: a real engine computes your numbers exactly, and the AI does what it's genuinely good at — meeting you where you are and explaining what to do next.

The AI isn't the point. The access — and the accuracy — is.

---

*Built in 72 hours for STEMinate Hacks 2026 by Isaac · [GitHub](https://github.com/isaacgong0311-hash/finpath) · [Live Demo](https://finpath-cyan.vercel.app) · [Instant demo (pre-loaded)](https://finpath-cyan.vercel.app/?data=JTdCJTIybW9udGhseUluY29tZSUyMiUzQTM1MDAlMkMlMjJjdXJyZW50U2F2aW5ncyUyMiUzQTg1MCUyQyUyMmV4cGVuc2VzJTIyJTNBJTVCJTdCJTIyY2F0ZWdvcnklMjIlM0ElMjJSZW50JTIwJTJGJTIwTW9ydGdhZ2UlMjIlMkMlMjJhbW91bnQlMjIlM0ExMzAwJTdEJTJDJTdCJTIyY2F0ZWdvcnklMjIlM0ElMjJHcm9jZXJpZXMlMjIlMkMlMjJhbW91bnQlMjIlM0E0NzAlN0QlMkMlN0IlMjJjYXRlZ29yeSUyMiUzQSUyMlRyYW5zcG9ydGF0aW9uJTIyJTJDJTIyYW1vdW50JTIyJTNBMzAwJTdEJTJDJTdCJTIyY2F0ZWdvcnklMjIlM0ElMjJVdGlsaXRpZXMlMjIlMkMlMjJhbW91bnQlMjIlM0ExNjAlN0QlMkMlN0IlMjJjYXRlZ29yeSUyMiUzQSUyMkhlYWx0aGNhcmUlMjIlMkMlMjJhbW91bnQlMjIlM0ExMTAlN0QlMkMlN0IlMjJjYXRlZ29yeSUyMiUzQSUyMlN1YnNjcmlwdGlvbnMlMjAlMkYlMjBFbnRlcnRhaW5tZW50JTIyJTJDJTIyYW1vdW50JTIyJTNBODAlN0QlMkMlN0IlMjJjYXRlZ29yeSUyMiUzQSUyMk90aGVyJTIyJTJDJTIyYW1vdW50JTIyJTNBMTgwJTdEJTVEJTJDJTIyZGVidHMlMjIlM0ElNUIlN0IlMjJpZCUyMiUzQSUyMmQtZGVtby0xJTIyJTJDJTIybmFtZSUyMiUzQSUyMkNyZWRpdCUyMENhcmQlMjIlMkMlMjJiYWxhbmNlJTIyJTNBNjgwMCUyQyUyMmludGVyZXN0UmF0ZSUyMiUzQTIzLjklMkMlMjJtaW5pbXVtUGF5bWVudCUyMiUzQTE1MCU3RCUyQyU3QiUyMmlkJTIyJTNBJTIyZC1kZW1vLTIlMjIlMkMlMjJuYW1lJTIyJTNBJTIyTWVkaWNhbCUyMEJpbGwlMjIlMkMlMjJiYWxhbmNlJTIyJTNBMTIwMCUyQyUyMmludGVyZXN0UmF0ZSUyMiUzQTAlMkMlMjJtaW5pbXVtUGF5bWVudCUyMiUzQTUwJTdEJTJDJTdCJTIyaWQlMjIlM0ElMjJkLWRlbW8tMyUyMiUyQyUyMm5hbWUlMjIlM0ElMjJDYXIlMjBMb2FuJTIyJTJDJTIyYmFsYW5jZSUyMiUzQTk1MDAlMkMlMjJpbnRlcmVzdFJhdGUlMjIlM0E3LjUlMkMlMjJtaW5pbXVtUGF5bWVudCUyMiUzQTE5MCU3RCU1RCU3RA%3D%3D)*
