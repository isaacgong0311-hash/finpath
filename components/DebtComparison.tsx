"use client";

import { useMemo, useState } from "react";
import type { Debt } from "@/lib/types";
import { compareStrategies, usd, fmtMonths } from "@/lib/finance";
import PayoffChart from "./PayoffChart";

interface Props {
  debts: Debt[];
  surplus: number;
}

/**
 * Interactive debt payoff planner. The extra-payment slider re-runs the full
 * avalanche vs snowball simulation live — every figure (months, interest,
 * interest saved) is recomputed deterministically on each change.
 */
export default function DebtComparison({ debts, surplus }: Props) {
  const sliderMax = Math.max(50, Math.round(Math.max(0, surplus) * 2 + 100));
  const [extra, setExtra] = useState<number>(Math.max(0, Math.round(surplus)));

  const cmp = useMemo(() => compareStrategies(debts, extra), [debts, extra]);
  const rec = cmp.recommended === "avalanche" ? cmp.avalanche : cmp.snowball;
  const other = cmp.recommended === "avalanche" ? cmp.snowball : cmp.avalanche;
  const recName = cmp.recommended === "avalanche" ? "Avalanche" : "Snowball";
  const otherName = cmp.recommended === "avalanche" ? "Snowball" : "Avalanche";

  return (
    <div className="fp-plan-card">
      <div className="fp-plan-card-hd">
        <span className="fp-plan-card-title">Debt Payoff Plan</span>
        <span className="fp-plan-card-tag">{debts.length} debts · {usd(debts.reduce((s, d) => s + d.balance, 0))} total</span>
      </div>

      {/* Extra payment slider */}
      <div className="fp-slider-row">
        <div className="fp-slider-label">
          <span>Extra toward debt / month</span>
          <strong>{usd(extra)}</strong>
        </div>
        <input
          type="range" min={0} max={sliderMax} step={10}
          value={extra}
          onChange={(e) => setExtra(Number(e.target.value))}
          className="fp-slider"
        />
        <div className="fp-slider-hint">
          {surplus > 0
            ? `Your monthly surplus is ${usd(surplus)} — drag to model paying more or less.`
            : `You're running a deficit. Even ${usd(extra)} extra changes the timeline below.`}
        </div>
      </div>

      {/* Headline savings callout */}
      {cmp.interestSaved >= 1 && (
        <div className="fp-savings-callout">
          <span className="fp-savings-big">{usd(cmp.interestSaved)}</span>
          <span className="fp-savings-cap">
            saved in interest with <strong>{recName}</strong> vs {otherName}
            {cmp.monthsSaved !== 0 && ` · ${Math.abs(cmp.monthsSaved)}mo ${cmp.monthsSaved > 0 ? "faster" : "slower"}`}
          </span>
        </div>
      )}

      {/* Strategy cards */}
      <div className="fp-strat-grid">
        <div className="fp-strat-card rec">
          <div className="fp-strat-name">
            {recName} <span className="fp-strat-badge">RECOMMENDED</span>
          </div>
          <div className="fp-strat-stats">
            <div><span className="fp-strat-num">{fmtMonths(rec.months)}</span><span className="fp-strat-lbl">to debt-free</span></div>
            <div><span className="fp-strat-num">{usd(rec.totalInterest)}</span><span className="fp-strat-lbl">total interest</span></div>
          </div>
        </div>
        <div className="fp-strat-card">
          <div className="fp-strat-name">{otherName}</div>
          <div className="fp-strat-stats">
            <div><span className="fp-strat-num">{fmtMonths(other.months)}</span><span className="fp-strat-lbl">to debt-free</span></div>
            <div><span className="fp-strat-num">{usd(other.totalInterest)}</span><span className="fp-strat-lbl">total interest</span></div>
          </div>
        </div>
      </div>

      <p className="fp-strat-reason">{cmp.reason}</p>

      {!rec.finished && (
        <p className="fp-strat-warning">
          ⚠ At this payment level, minimums barely outpace interest — increase the slider to actually clear these debts.
        </p>
      )}

      {/* Chart */}
      <PayoffChart
        primary={rec}
        secondary={other}
        primaryLabel={recName}
        secondaryLabel={otherName}
      />

      {/* Payoff order */}
      <div className="fp-payoff-order">
        <span className="fp-payoff-order-lbl">{recName} order:</span>
        {rec.order.map((name, i) => (
          <span key={name} className="fp-payoff-chip">
            <span className="fp-payoff-step">{i + 1}</span>{name}
            {rec.payoffMonth[name] && <span className="fp-payoff-when">· {fmtMonths(rec.payoffMonth[name])}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
