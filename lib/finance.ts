/**
 * FinPath deterministic finance engine.
 *
 * Every number a user sees — health score, debt payoff timeline, interest
 * saved, emergency-fund runway — is computed here, in plain TypeScript, with
 * no LLM in the loop. The AI's only job is to *explain* these results. This
 * guarantees the math is correct and reproducible.
 *
 * Pure functions, no I/O — safe to import on both the client and the server.
 */

import type { BudgetData, Debt } from "./types";

// ── formatting helpers ────────────────────────────────────────────────
export const usd = (n: number) => "$" + Math.round(n).toLocaleString();
export const fmtMonths = (m: number) =>
  m >= 12 ? `${Math.floor(m / 12)}y ${m % 12}m` : `${m}m`;

const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));

// ── totals ────────────────────────────────────────────────────────────
export interface Totals {
  income: number;
  totalExpenses: number;
  totalDebtMin: number;
  totalSpending: number;
  surplus: number;
  savingsRate: number;
  housing: number;
}

function housingAmount(data: BudgetData): number {
  const h = data.expenses.find((e) => {
    const c = e.category.toLowerCase();
    return c.includes("rent") || c.includes("mort") || c.includes("hous");
  });
  return h?.amount ?? 0;
}

export function getTotals(data: BudgetData): Totals {
  const totalExpenses = data.expenses.reduce((s, e) => s + e.amount, 0);
  const totalDebtMin = data.debts.reduce((s, d) => s + d.minimumPayment, 0);
  const totalSpending = totalExpenses + totalDebtMin;
  const surplus = data.monthlyIncome - totalSpending;
  return {
    income: data.monthlyIncome,
    totalExpenses,
    totalDebtMin,
    totalSpending,
    surplus,
    savingsRate: data.monthlyIncome > 0 ? surplus / data.monthlyIncome : 0,
    housing: housingAmount(data),
  };
}

// ── health score (transparent rubric, 100 pts) ────────────────────────
export type SubStatus = "good" | "watch" | "poor";

export interface SubScore {
  key: string;
  label: string;
  points: number;
  max: number;
  detail: string;
  status: SubStatus;
}

export interface HealthScore {
  score: number;
  label: string;
  subs: SubScore[];
}

function statusOf(points: number, max: number): SubStatus {
  const r = max > 0 ? points / max : 0;
  return r >= 0.75 ? "good" : r >= 0.4 ? "watch" : "poor";
}

export function computeHealth(data: BudgetData, t: Totals): HealthScore {
  const debtRatio = t.income > 0 ? t.totalDebtMin / t.income : 0;
  const housingRatio = t.income > 0 ? t.housing / t.income : 0;
  const current = data.currentSavings ?? 0;
  const monthsCovered = t.totalSpending > 0 ? current / t.totalSpending : 0;

  // Each component is normalized to a target then weighted.
  const pSav = clamp(t.savingsRate / 0.2) * 30; // 20%+ savings → full
  const pDebt = clamp(1 - debtRatio / 0.4) * 25; // 0% debt → full, 40%+ → 0
  const pHouse = clamp((0.6 - housingRatio) / 0.3) * 20; // ≤30% → full, 60%+ → 0
  const pEm = clamp(monthsCovered / 3) * 25; // 3 months → full

  const subs: SubScore[] = [
    {
      key: "savings",
      label: "Savings Rate",
      points: pSav,
      max: 30,
      detail: `${(t.savingsRate * 100).toFixed(0)}% of income kept · target ≥20%`,
      status: statusOf(pSav, 30),
    },
    {
      key: "debt",
      label: "Debt Burden",
      points: pDebt,
      max: 25,
      detail: `${(debtRatio * 100).toFixed(0)}% of income to debt minimums · target <15%`,
      status: statusOf(pDebt, 25),
    },
    {
      key: "housing",
      label: "Housing Cost",
      points: pHouse,
      max: 20,
      detail: `${(housingRatio * 100).toFixed(0)}% of income on housing · target ≤30%`,
      status: statusOf(pHouse, 20),
    },
    {
      key: "emergency",
      label: "Emergency Cushion",
      points: pEm,
      max: 25,
      detail: `${monthsCovered.toFixed(1)} months saved · target 3 months`,
      status: statusOf(pEm, 25),
    },
  ];

  const score = Math.round(pSav + pDebt + pHouse + pEm);
  const label =
    score >= 80 ? "Excellent" :
    score >= 65 ? "Strong" :
    score >= 50 ? "Building" :
    score >= 35 ? "At Risk" :
    "Critical";

  return { score, label, subs };
}

// ── debt payoff simulation ────────────────────────────────────────────
export type Strategy = "avalanche" | "snowball";

export interface PayoffResult {
  strategy: Strategy;
  months: number;
  totalInterest: number;
  totalPaid: number;
  finished: boolean;
  schedule: { month: number; balance: number }[];
  order: string[];
  payoffMonth: Record<string, number>;
}

/**
 * Month-by-month amortization. Pays every debt's minimum, then funnels the
 * `extra` (plus any freed-up minimums from cleared debts) at the target debt
 * chosen by `strategy`. Avalanche = highest APR first (minimizes interest);
 * snowball = lowest balance first (fastest first win).
 */
export function simulatePayoff(
  debts: Debt[],
  extra: number,
  strategy: Strategy
): PayoffResult {
  const ds = debts.map((d) => ({ ...d }));
  const order = [...ds].sort((a, b) =>
    strategy === "avalanche"
      ? b.interestRate - a.interestRate
      : a.balance - b.balance
  );

  let month = 0;
  let totalInterest = 0;
  let totalPaid = 0;
  const start = ds.reduce((s, d) => s + d.balance, 0);
  const schedule = [{ month: 0, balance: start }];
  const payoffMonth: Record<string, number> = {};
  const MAX = 600;

  while (ds.some((d) => d.balance > 0.005) && month < MAX) {
    month++;

    // 1. accrue one month of interest
    for (const d of ds) {
      if (d.balance > 0) {
        const i = d.balance * (d.interestRate / 100 / 12);
        d.balance += i;
        totalInterest += i;
      }
    }

    // 2. budget = every active minimum + the user's extra
    let available = extra;
    for (const d of ds) if (d.balance > 0) available += d.minimumPayment;

    // 3. pay minimums (capped at remaining balance)
    for (const d of order) {
      if (d.balance <= 0) continue;
      const pay = Math.min(d.minimumPayment, d.balance, available);
      d.balance -= pay;
      available -= pay;
      totalPaid += pay;
    }

    // 4. funnel whatever is left at the target debt(s), in strategy order
    for (const d of order) {
      if (available <= 0) break;
      if (d.balance <= 0) continue;
      const pay = Math.min(available, d.balance);
      d.balance -= pay;
      available -= pay;
      totalPaid += pay;
    }

    for (const d of order)
      if (d.balance <= 0.005 && !(d.name in payoffMonth)) payoffMonth[d.name] = month;

    schedule.push({
      month,
      balance: ds.reduce((s, d) => s + Math.max(0, d.balance), 0),
    });
  }

  return {
    strategy,
    months: month,
    totalInterest,
    totalPaid,
    finished: ds.every((d) => d.balance <= 0.005),
    schedule,
    order: order.map((d) => d.name),
    payoffMonth,
  };
}

export interface Comparison {
  avalanche: PayoffResult;
  snowball: PayoffResult;
  interestSaved: number;
  monthsSaved: number;
  recommended: Strategy;
  reason: string;
  extra: number;
}

export function compareStrategies(debts: Debt[], extra: number): Comparison {
  const avalanche = simulatePayoff(debts, extra, "avalanche");
  const snowball = simulatePayoff(debts, extra, "snowball");
  const interestSaved = snowball.totalInterest - avalanche.totalInterest;
  const monthsSaved = snowball.months - avalanche.months;

  // Avalanche always minimizes interest. Recommend it unless the savings are
  // trivial and snowball clears a first debt faster (momentum matters).
  const firstWinAvalanche = Math.min(...Object.values(avalanche.payoffMonth));
  const firstWinSnowball = Math.min(...Object.values(snowball.payoffMonth));
  const recommended: Strategy =
    interestSaved >= 50 ? "avalanche"
    : firstWinSnowball < firstWinAvalanche ? "snowball"
    : "avalanche";

  const reason =
    recommended === "avalanche"
      ? `Avalanche saves you ${usd(interestSaved)} in interest by targeting your highest-APR debt first.`
      : `The interest difference is small (${usd(Math.abs(interestSaved))}), so snowball wins — clearing your first debt in ${fmtMonths(firstWinSnowball)} builds momentum.`;

  return { avalanche, snowball, interestSaved, monthsSaved, recommended, reason, extra };
}

// ── emergency fund ────────────────────────────────────────────────────
export interface EmergencyPlan {
  monthlySpending: number;
  current: number;
  monthsCovered: number;
  target3: number;
  target6: number;
  monthlySaving: number;
  monthsTo3: number | null;
  monthsTo6: number | null;
}

export function emergencyPlan(data: BudgetData, t: Totals): EmergencyPlan {
  const current = data.currentSavings ?? 0;
  const monthlySpending = t.totalSpending;
  const monthlySaving = Math.max(0, t.surplus);
  const target3 = monthlySpending * 3;
  const target6 = monthlySpending * 6;
  const need = (target: number) =>
    monthlySaving > 0 ? Math.ceil(Math.max(0, target - current) / monthlySaving) : null;

  return {
    monthlySpending,
    current,
    monthsCovered: monthlySpending > 0 ? current / monthlySpending : 0,
    target3,
    target6,
    monthlySaving,
    monthsTo3: need(target3),
    monthsTo6: need(target6),
  };
}

// ── top-level entry point ─────────────────────────────────────────────
export interface Analysis {
  totals: Totals;
  health: HealthScore;
  comparison: Comparison | null;
  emergency: EmergencyPlan;
  extra: number;
}

export function computeAnalysis(data: BudgetData, extraOverride?: number): Analysis {
  const totals = getTotals(data);
  const extra = extraOverride ?? Math.max(0, totals.surplus);
  return {
    totals,
    health: computeHealth(data, totals),
    comparison: data.debts.length > 0 ? compareStrategies(data.debts, extra) : null,
    emergency: emergencyPlan(data, totals),
    extra,
  };
}
