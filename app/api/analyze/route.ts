import { NextRequest, NextResponse } from "next/server";
import { getGroqClient, MODEL, isMockMode } from "@/lib/groq";
import type { BudgetData } from "@/lib/types";
import { computeAnalysis, usd, fmtMonths, type Analysis } from "@/lib/finance";

const SYSTEM_PROMPT = `You are FinPath, a warm, expert, non-judgmental financial coach.

You are given a user's budget AND a set of EXACT figures already computed by FinPath's deterministic engine: a health score, a debt-payoff simulation (avalanche vs snowball), and an emergency-fund timeline. These numbers are correct and final.

RULES:
- NEVER recompute, restate as tables, or contradict the engine's numbers. Reference them naturally.
- Do NOT output a score or big tables — the app already renders those visually next to you.
- Write a SHORT coaching narrative (under ~280 words) in markdown with these sections:

## Where you stand
2–3 sentences reading their situation honestly, citing the score and one or two key drivers.

## Your #1 move this month
The single highest-impact action, specific to their numbers.

## Save vs. pay off debt
Address the real tension between building their emergency fund and attacking debt, given their surplus. Give a concrete split or sequence.

## Do this week
3 concrete, achievable bullets.

End with one short encouraging line in italics. Tone: warm, direct, never preachy.`;

function buildPrompt(data: BudgetData, a: Analysis): string {
  const t = a.totals;
  const lines: string[] = [];
  lines.push(`HEALTH SCORE: ${a.health.score}/100 (${a.health.label})`);
  lines.push(`Sub-scores: ${a.health.subs.map((s) => `${s.label} ${Math.round(s.points)}/${s.max}`).join(", ")}`);
  lines.push(`Income $${t.income}/mo · Spending ${usd(t.totalSpending)}/mo · Surplus ${usd(t.surplus)}/mo (${(t.savingsRate * 100).toFixed(0)}% rate)`);
  lines.push(`Current savings ${usd(data.currentSavings ?? 0)} = ${a.emergency.monthsCovered.toFixed(1)} months covered.`);
  lines.push(`Emergency: ${a.emergency.monthsTo3 !== null ? `${fmtMonths(a.emergency.monthsTo3)} to a 3-month fund at ${usd(a.emergency.monthlySaving)}/mo` : "no surplus to save yet"}.`);

  if (a.comparison) {
    const c = a.comparison;
    const rec = c.recommended === "avalanche" ? c.avalanche : c.snowball;
    lines.push(`DEBTS: ${data.debts.map((d) => `${d.name} ${usd(d.balance)} @ ${d.interestRate}% APR`).join("; ")}`);
    lines.push(`Recommended strategy: ${c.recommended.toUpperCase()} — debt-free in ${fmtMonths(rec.months)}, ${usd(rec.totalInterest)} total interest, saving ${usd(c.interestSaved)} vs the other method (assuming ${usd(c.extra)}/mo extra).`);
    lines.push(`Payoff order: ${rec.order.join(" → ")}.`);
  } else {
    lines.push("DEBTS: none.");
  }

  const expSummary = data.expenses.map((e) => `${e.category} ${usd(e.amount)}`).join(", ");
  lines.push(`Expenses: ${expSummary}.`);
  return lines.join("\n");
}

function mockNarrative(data: BudgetData, a: Analysis): string {
  const t = a.totals;
  const c = a.comparison;
  const debtLine = c
    ? `Your highest-leverage move is the **${c.recommended}** method — it clears your debt in ${fmtMonths((c.recommended === "avalanche" ? c.avalanche : c.snowball).months)} and saves ${usd(c.interestSaved)} in interest versus the alternative.`
    : `With no debt, your focus is building that emergency cushion and increasing your savings rate.`;

  return `## Where you stand

You scored **${a.health.score}/100 — ${a.health.label}**. ${
    t.surplus > 0
      ? `You're keeping ${usd(t.surplus)}/mo (${(t.savingsRate * 100).toFixed(0)}% of income), which is the engine of everything that follows.`
      : `You're running a deficit of ${usd(Math.abs(t.surplus))}/mo, so step one is freeing up cash flow.`
  }

## Your #1 move this month

${debtLine}

## Save vs. pay off debt

${
  a.emergency.monthsCovered < 1
    ? `Build a **$1,000 starter buffer first** — it stops a surprise expense from becoming new debt. Then redirect your surplus to debt.`
    : `You've got ${a.emergency.monthsCovered.toFixed(1)} months saved. Split your ${usd(t.surplus)} surplus: keep a trickle to savings, send the rest at your top-APR debt.`
}

## Do this week

- Automate a transfer of part of your surplus on payday
- Audit subscriptions — most people find $40–80/mo
- ${c ? `Call your highest-APR lender and ask for a rate reduction` : `Open a high-yield savings account for your emergency fund`}

*You've got this. Small, consistent steps compound into big change.*`;
}

export async function POST(req: NextRequest) {
  const body: BudgetData = await req.json();
  const analysis = computeAnalysis(body);
  const client = getGroqClient();

  if (isMockMode() || !client) {
    return new NextResponse(mockNarrative(body, analysis), {
      headers: { "Content-Type": "text/plain; charset=utf-8", "X-Analysis-Mode": "mock" },
    });
  }

  const stream = await client.chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildPrompt(body, analysis) },
    ],
    stream: true,
    max_tokens: 900,
    temperature: 0.6,
  });

  const enc = new TextEncoder();
  const readable = new ReadableStream({
    async start(ctrl) {
      for await (const chunk of stream) {
        const t = chunk.choices[0]?.delta?.content ?? "";
        if (t) ctrl.enqueue(enc.encode(t));
      }
      ctrl.close();
    },
  });

  return new NextResponse(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Transfer-Encoding": "chunked" },
  });
}
