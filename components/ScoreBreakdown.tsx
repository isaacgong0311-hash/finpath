"use client";

import type { HealthScore } from "@/lib/finance";
import ScoreGauge from "./ScoreGauge";

interface Props {
  health: HealthScore;
}

/**
 * Deterministic financial health score with a fully transparent breakdown:
 * every sub-component shows the points earned, the max, and the metric behind
 * it. Nothing here comes from the LLM.
 */
export default function ScoreBreakdown({ health }: Props) {
  return (
    <div className="fp-plan-card fp-score-card">
      <div className="fp-plan-card-hd">
        <span className="fp-plan-card-title">Financial Health Score</span>
        <span className="fp-plan-card-tag">computed · not AI-generated</span>
      </div>

      <div className="fp-score-body">
        <div className="fp-score-gauge-wrap">
          <ScoreGauge score={health.score} label={health.label} />
        </div>

        <div className="fp-subscores">
          {health.subs.map((s) => (
            <div key={s.key} className="fp-subscore">
              <div className="fp-subscore-top">
                <span className="fp-subscore-label">{s.label}</span>
                <span className={`fp-subscore-pts fp-st--${s.status}`}>
                  {Math.round(s.points)}<span className="fp-subscore-max">/{s.max}</span>
                </span>
              </div>
              <div className="fp-subscore-track">
                <div
                  className={`fp-subscore-bar fp-st--${s.status}`}
                  style={{ width: `${(s.points / s.max) * 100}%` }}
                />
              </div>
              <span className="fp-subscore-detail">{s.detail}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
