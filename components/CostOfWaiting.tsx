"use client";

import { useMemo } from "react";
import type { Debt } from "@/lib/types";
import { simulatePayoff, usd, fmtMonths, type Comparison } from "@/lib/finance";

interface Props {
  debts: Debt[];
  comparison: Comparison;
}

export default function CostOfWaiting({ debts, comparison }: Props) {
  const minimumOnly = useMemo(
    () => (comparison.extra > 0 ? simulatePayoff(debts, 0, "avalanche") : null),
    [debts, comparison.extra]
  );

  if (!minimumOnly || comparison.extra <= 0) return null;

  const rec = comparison.recommended === "avalanche" ? comparison.avalanche : comparison.snowball;
  const monthsSaved = minimumOnly.months - rec.months;
  const interestSaved = minimumOnly.totalInterest - rec.totalInterest;

  if (monthsSaved < 1 && interestSaved < 10) return null;

  const maxMonths = Math.max(minimumOnly.months, rec.months, 1);
  const recPct = (rec.months / maxMonths) * 100;
  const minPct = Math.min((minimumOnly.months / maxMonths) * 100, 100);
  const earlyFreedUp = usd(comparison.extra * Math.max(0, monthsSaved));

  return (
    <div className="fp-plan-card">
      <div className="fp-plan-card-hd">
        <span className="fp-plan-card-title">The Cost of Waiting</span>
        <span className="fp-plan-card-tag">your plan vs. minimums only</span>
      </div>

      {!minimumOnly.finished && (
        <div className="fp-strat-warning" style={{ marginBottom: 14 }}>
          ⚠ At minimum payments alone, these debts would take{" "}
          {Math.floor(minimumOnly.months / 12)}+ years to pay off — interest
          compounds faster than the minimums clear the balance.
        </div>
      )}

      <div className="fp-cow-bars">
        <div className="fp-cow-row">
          <span className="fp-cow-lbl">Your plan</span>
          <div className="fp-cow-track">
            <div className="fp-cow-bar fp-cow-bar--rec" style={{ width: `${recPct}%` }} />
          </div>
          <span className="fp-cow-time">{fmtMonths(rec.months)}</span>
        </div>
        <div className="fp-cow-row">
          <span className="fp-cow-lbl">Minimums only</span>
          <div className="fp-cow-track">
            <div className="fp-cow-bar fp-cow-bar--min" style={{ width: `${minPct}%` }} />
          </div>
          <span className="fp-cow-time fp-cow-time--dim">
            {minimumOnly.finished ? fmtMonths(minimumOnly.months) : `${Math.floor(minimumOnly.months / 12)}y+`}
          </span>
        </div>
      </div>

      <div className="fp-cow-stats">
        <div className="fp-cow-stat">
          <span className="fp-cow-num">{monthsSaved > 0 ? fmtMonths(monthsSaved) : "<1m"}</span>
          <span className="fp-cow-cap">sooner debt-free</span>
        </div>
        <div className="fp-cow-stat">
          <span className="fp-cow-num">{usd(Math.max(0, interestSaved))}</span>
          <span className="fp-cow-cap">interest saved</span>
        </div>
        <div className="fp-cow-stat">
          <span className="fp-cow-num">{earlyFreedUp}</span>
          <span className="fp-cow-cap">cash freed early</span>
        </div>
      </div>

      <p className="fp-cow-footer">
        By putting <strong>{usd(comparison.extra)}/mo</strong> toward debt now, you unlock
        that money <strong>{monthsSaved > 0 ? fmtMonths(monthsSaved) + " sooner" : "earlier"}</strong>
        {" "}— time that {usd(comparison.extra)}/mo could instead spend in savings or investments.
      </p>
    </div>
  );
}
