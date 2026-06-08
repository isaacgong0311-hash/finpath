"use client";

import type { EmergencyPlan } from "@/lib/finance";
import { usd, fmtMonths } from "@/lib/finance";

interface Props {
  plan: EmergencyPlan;
}

export default function EmergencyTimeline({ plan }: Props) {
  const pct3 = Math.min((plan.current / plan.target3) * 100, 100);
  const status =
    plan.monthsCovered >= 3 ? "good" : plan.monthsCovered >= 1 ? "watch" : "poor";

  return (
    <div className="fp-plan-card">
      <div className="fp-plan-card-hd">
        <span className="fp-plan-card-title">Emergency Fund</span>
        <span className="fp-plan-card-tag">
          {plan.monthsCovered.toFixed(1)} of 3 months covered
        </span>
      </div>

      {/* Progress toward 3-month target */}
      <div className="fp-em-progress">
        <div className="fp-em-track">
          <div className={`fp-em-bar fp-st--${status}`} style={{ width: `${pct3}%` }} />
          <div className="fp-em-marker" style={{ left: "50%" }} title="1.5mo" />
        </div>
        <div className="fp-em-scale">
          <span>{usd(plan.current)} now</span>
          <span>{usd(plan.target3)} (3mo goal)</span>
        </div>
      </div>

      <div className="fp-em-grid">
        <div className="fp-em-cell">
          <span className="fp-em-num">
            {plan.monthsTo3 !== null ? fmtMonths(plan.monthsTo3) : "—"}
          </span>
          <span className="fp-em-lbl">to 3-month fund</span>
        </div>
        <div className="fp-em-cell">
          <span className="fp-em-num">
            {plan.monthsTo6 !== null ? fmtMonths(plan.monthsTo6) : "—"}
          </span>
          <span className="fp-em-lbl">to 6-month fund</span>
        </div>
        <div className="fp-em-cell">
          <span className="fp-em-num">{usd(plan.monthlySaving)}</span>
          <span className="fp-em-lbl">/mo available to save</span>
        </div>
      </div>

      {plan.monthlySaving <= 0 && (
        <p className="fp-strat-warning">
          ⚠ No surplus to save right now — the action plan focuses on freeing up cash flow first.
        </p>
      )}
    </div>
  );
}
