"use client";

import type { Analysis } from "@/lib/finance";
import ScoreBreakdown from "./ScoreBreakdown";
import DebtComparison from "./DebtComparison";
import EmergencyTimeline from "./EmergencyTimeline";
import CostOfWaiting from "./CostOfWaiting";
import ResourcePanel from "./ResourcePanel";
import type { Debt } from "@/lib/types";

interface Props {
  analysis: Analysis;
  debts: Debt[];
}

/**
 * The computed half of FinPath. Renders instantly from the deterministic
 * engine — no waiting on the LLM. The AI narrative (in the terminal panel)
 * coaches on top of exactly these numbers.
 */
export default function FinancialPlan({ analysis, debts }: Props) {
  return (
    <section className="fp-plan fp-fade-in">
      <div className="fp-plan-header">
        <div className="fp-plan-eyebrow">
          <span className="fp-plan-dot" /> COMPUTED FINANCIAL PLAN
        </div>
        <h2 className="fp-plan-h2">Your numbers, calculated exactly.</h2>
        <p className="fp-plan-sub">
          Every figure below is computed by FinPath&apos;s engine — debt simulated
          month-by-month, score from a transparent rubric. The AI coach explains
          them; it never invents them.
        </p>
      </div>

      <div className="fp-plan-grid">
        <ScoreBreakdown health={analysis.health} />
        <EmergencyTimeline plan={analysis.emergency} />
      </div>

      {analysis.comparison && (
        <>
          <DebtComparison debts={debts} surplus={analysis.totals.surplus} />
          <CostOfWaiting debts={debts} comparison={analysis.comparison} />
        </>
      )}

      <ResourcePanel health={analysis.health} />
    </section>
  );
}
