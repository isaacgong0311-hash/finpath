"use client";

import { useState, useEffect } from "react";
import type { BudgetData, Debt, Expense } from "@/lib/types";

const DEFAULT_EXPENSES: Expense[] = [
  { category: "Rent / Mortgage", amount: 0 },
  { category: "Groceries", amount: 0 },
  { category: "Transportation", amount: 0 },
  { category: "Utilities", amount: 0 },
  { category: "Healthcare", amount: 0 },
  { category: "Subscriptions / Entertainment", amount: 0 },
  { category: "Other", amount: 0 },
];

const DEMO_DATA: BudgetData = {
  monthlyIncome: 3500,
  currentSavings: 850,
  expenses: [
    { category: "Rent / Mortgage", amount: 1300 },
    { category: "Groceries", amount: 470 },
    { category: "Transportation", amount: 300 },
    { category: "Utilities", amount: 160 },
    { category: "Healthcare", amount: 110 },
    { category: "Subscriptions / Entertainment", amount: 80 },
    { category: "Other", amount: 180 },
  ],
  // Highest-APR (credit card) is NOT the smallest balance (medical) — this is
  // exactly the case where avalanche vs snowball diverge, so the engine has
  // something real to show.
  debts: [
    { id: "d-demo-1", name: "Credit Card", balance: 6800, interestRate: 23.9, minimumPayment: 150 },
    { id: "d-demo-2", name: "Medical Bill", balance: 1200, interestRate: 0, minimumPayment: 50 },
    { id: "d-demo-3", name: "Car Loan", balance: 9500, interestRate: 7.5, minimumPayment: 190 },
  ],
};

const EMPTY_DEBT: Omit<Debt, "id"> = { name: "", balance: 0, interestRate: 0, minimumPayment: 0 };

const EXPENSE_BENCHMARKS: Record<string, number> = {
  "Rent / Mortgage": 30,
  "Groceries": 15,
  "Transportation": 15,
};

interface Props {
  onSubmit: (data: BudgetData) => void;
  loading: boolean;
  demoSignal?: number;
}

export default function BudgetForm({ onSubmit, loading, demoSignal = 0 }: Props) {
  const [income, setIncome] = useState<string>("");
  const [savings, setSavings] = useState<string>("");
  const [expenses, setExpenses] = useState<Expense[]>(DEFAULT_EXPENSES);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [showDebtForm, setShowDebtForm] = useState(false);
  const [newDebt, setNewDebt] = useState<Omit<Debt, "id">>(EMPTY_DEBT);

  // One-click example from the hero: fill the visible fields AND analyze in a
  // single action. Submitting DEMO_DATA directly avoids waiting on state.
  useEffect(() => {
    if (demoSignal > 0) {
      fillSample();
      onSubmit(DEMO_DATA);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoSignal]);

  const totalExpenses = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const totalDebtMin = debts.reduce((s, d) => s + (Number(d.minimumPayment) || 0), 0);
  const incomeNum = Number(income) || 0;
  const surplus = incomeNum - totalExpenses - totalDebtMin;
  const totalSpending = totalExpenses + totalDebtMin;
  const spendingPct = incomeNum > 0 ? Math.round((totalSpending / incomeNum) * 100) : 0;

  function updateExpense(idx: number, val: string) {
    setExpenses((prev) =>
      prev.map((e, i) => (i === idx ? { ...e, amount: Number(val) || 0 } : e))
    );
  }

  function addDebt() {
    if (!newDebt.name) return;
    setDebts((prev) => [...prev, { ...newDebt, id: `d-${Date.now()}` }]);
    setNewDebt(EMPTY_DEBT);
    setShowDebtForm(false);
  }

  function removeDebt(id: string) {
    setDebts((prev) => prev.filter((d) => d.id !== id));
  }

  function fillSample() {
    setIncome(String(DEMO_DATA.monthlyIncome));
    setSavings(String(DEMO_DATA.currentSavings ?? 0));
    setExpenses(
      DEFAULT_EXPENSES.map((def) => {
        const match = DEMO_DATA.expenses.find((e) => e.category === def.category);
        return match ?? def;
      })
    );
    setDebts(DEMO_DATA.debts);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!income || Number(income) <= 0) return;
    onSubmit({
      monthlyIncome: Number(income),
      currentSavings: Number(savings) || 0,
      expenses: expenses.filter((e) => e.amount > 0),
      debts,
    });
  }

  function expensePct(amount: number) {
    if (!incomeNum) return 0;
    return Math.min((amount / incomeNum) * 100, 100);
  }

  function expenseStatus(category: string, pct: number): "ok" | "watch" | "high" {
    const benchmark = EXPENSE_BENCHMARKS[category];
    if (!benchmark) return pct > 20 ? "high" : pct > 14 ? "watch" : "ok";
    return pct > benchmark ? "high" : pct > benchmark * 0.85 ? "watch" : "ok";
  }

  return (
    <div className="fp-card">
      <div className="fp-card-header">
        <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <span className="fp-card-title">Step 1 · Enter your budget</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--ink-3)", letterSpacing: "0.04em" }}>
            Just income is required — the rest is optional.
          </span>
        </div>
        <button type="button" onClick={fillSample} className="fp-btn-demo">
          ◆ Fill sample
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="fp-card-body"
        style={{ display: "flex", flexDirection: "column", gap: 0 }}
      >
        {/* Income + savings */}
        <div className="fp-grid-2">
          <div>
            <label className="fp-label">Monthly take-home income</label>
            <div className="fp-input-wrap">
              <span className="fp-input-sym">$</span>
              <input
                type="number" min="0" step="1" placeholder="3,500"
                value={income} onChange={(e) => setIncome(e.target.value)}
                className="fp-input" required
              />
            </div>
          </div>
          <div>
            <label className="fp-label">Current savings</label>
            <div className="fp-input-wrap">
              <span className="fp-input-sym">$</span>
              <input
                type="number" min="0" step="1" placeholder="0"
                value={savings} onChange={(e) => setSavings(e.target.value)}
                className="fp-input"
              />
            </div>
          </div>
        </div>

        <div className="fp-divider" style={{ marginTop: 18 }}>
          <hr /><span>Monthly Expenses</span><hr />
        </div>

        <div className="fp-grid-2">
          {expenses.map((exp, i) => {
            const pct = expensePct(exp.amount);
            const status = exp.amount > 0 && incomeNum > 0
              ? expenseStatus(exp.category, pct)
              : "ok";
            return (
              <div key={exp.category}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <label className="fp-label">{exp.category}</label>
                  {exp.amount > 0 && incomeNum > 0 && (
                    <span className={`fp-exp-pct fp-exp-pct--${status}`}>
                      {Math.round(pct)}%
                    </span>
                  )}
                </div>
                <div className="fp-input-wrap">
                  <span className="fp-input-sym">$</span>
                  <input
                    type="number" min="0" step="1" placeholder="0"
                    value={exp.amount === 0 ? "" : exp.amount}
                    onChange={(e) => updateExpense(i, e.target.value)}
                    className="fp-input"
                  />
                </div>
                {exp.amount > 0 && incomeNum > 0 && (
                  <div className="fp-exp-bar-track">
                    <div
                      className={`fp-exp-bar fp-exp-bar--${status}`}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="fp-divider" style={{ marginTop: 18 }}>
          <hr /><span>Debts (optional)</span><hr />
        </div>

        {debts.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
            {debts.map((d) => (
              <div
                key={d.id}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  background: "var(--bg-input)", border: "1px solid var(--border)",
                  borderRadius: "var(--r-sm)", padding: "8px 11px",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  <span style={{
                    fontFamily: "var(--font-sans)", fontSize: 13,
                    fontWeight: 600, color: "var(--ink)",
                  }}>
                    {d.name}
                  </span>
                  <span style={{
                    fontFamily: "var(--font-mono)", fontSize: 10,
                    color: "var(--ink-3)", letterSpacing: "0.06em",
                  }}>
                    ${d.balance.toLocaleString()} · {d.interestRate}% APR · ${d.minimumPayment}/mo min
                  </span>
                </div>
                <button type="button" onClick={() => removeDebt(d.id)} className="fp-debt-rm">×</button>
              </div>
            ))}
          </div>
        )}

        {showDebtForm ? (
          <div style={{
            background: "var(--bg-input)", border: "1px solid var(--border)",
            borderRadius: "var(--r-md)", padding: 14,
            display: "flex", flexDirection: "column", gap: 10,
          }}>
            <div>
              <label className="fp-label">Debt name</label>
              <input type="text" placeholder="Chase Credit Card"
                value={newDebt.name}
                onChange={(e) => setNewDebt((p) => ({ ...p, name: e.target.value }))}
                className="fp-input" />
            </div>
            <div className="fp-grid-2">
              <div>
                <label className="fp-label">Balance ($)</label>
                <input type="number" min="0" placeholder="4200"
                  value={newDebt.balance || ""}
                  onChange={(e) => setNewDebt((p) => ({ ...p, balance: Number(e.target.value) }))}
                  className="fp-input" />
              </div>
              <div>
                <label className="fp-label">APR (%)</label>
                <input type="number" min="0" step="0.1" placeholder="24.9"
                  value={newDebt.interestRate || ""}
                  onChange={(e) => setNewDebt((p) => ({ ...p, interestRate: Number(e.target.value) }))}
                  className="fp-input" />
              </div>
            </div>
            <div>
              <label className="fp-label">Minimum payment ($/mo)</label>
              <div className="fp-input-wrap">
                <span className="fp-input-sym">$</span>
                <input type="number" min="0" placeholder="95"
                  value={newDebt.minimumPayment || ""}
                  onChange={(e) => setNewDebt((p) => ({ ...p, minimumPayment: Number(e.target.value) }))}
                  className="fp-input" />
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" onClick={addDebt} className="fp-btn" style={{ flex: 1, padding: "9px 0" }}>
                Add Debt
              </button>
              <button type="button" onClick={() => setShowDebtForm(false)} className="fp-btn-sm" style={{ paddingLeft: 14, paddingRight: 14 }}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setShowDebtForm(true)} className="fp-btn-add">
            + Add a debt (credit card, student loan, medical...)
          </button>
        )}

        {/* Spending summary */}
        {incomeNum > 0 && (
          <div className="fp-budget-summary" style={{ marginTop: 16 }}>
            <div className="fp-budget-bar-track">
              <div
                className={`fp-budget-bar ${spendingPct > 90 ? "high" : spendingPct > 75 ? "watch" : "ok"}`}
                style={{ width: `${Math.min(spendingPct, 100)}%` }}
              />
            </div>
            <div className="fp-budget-row">
              <span className="fp-budget-label">
                Spending: <strong>${totalSpending.toLocaleString()}</strong>
                <span className="fp-budget-pct"> ({spendingPct}% of income)</span>
              </span>
              <span className={`fp-surplus-amt ${surplus > 0 ? "pos" : surplus < 0 ? "neg" : "zero"}`}>
                {surplus >= 0 ? "+" : ""}${surplus.toLocaleString()} / mo
              </span>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !income || Number(income) <= 0}
          className="fp-btn"
          style={{ width: "100%", marginTop: 16 }}
        >
          {loading ? (
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span className="fp-spinner" /> Building your plan...
            </span>
          ) : (
            "Step 2 · Build my plan →"
          )}
        </button>
        <span style={{
          fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--ink-3)",
          textAlign: "center", marginTop: 8, letterSpacing: "0.03em",
        }}>
          Your plan appears below in seconds — free, no sign-up.
        </span>
      </form>
    </div>
  );
}
