"use client";

import type { PayoffResult } from "@/lib/finance";
import { fmtMonths, usd } from "@/lib/finance";

interface Props {
  primary: PayoffResult;   // recommended strategy
  secondary: PayoffResult; // the other one
  primaryLabel: string;
  secondaryLabel: string;
}

/**
 * Hand-built SVG line chart of total debt balance over time for both payoff
 * strategies. No charting library — keeps the bundle small and the math
 * fully ours.
 */
export default function PayoffChart({ primary, secondary, primaryLabel, secondaryLabel }: Props) {
  const W = 620, H = 240;
  const padL = 56, padR = 16, padT = 16, padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxMonth = Math.max(primary.months, secondary.months, 1);
  const maxBal = Math.max(
    primary.schedule[0]?.balance ?? 0,
    secondary.schedule[0]?.balance ?? 0,
    1
  );

  const x = (m: number) => padL + (m / maxMonth) * plotW;
  const y = (b: number) => padT + (1 - b / maxBal) * plotH;

  const path = (s: PayoffResult) =>
    s.schedule.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.month).toFixed(1)},${y(p.balance).toFixed(1)}`).join(" ");

  const area = (s: PayoffResult) =>
    `${path(s)} L${x(s.schedule[s.schedule.length - 1].month).toFixed(1)},${y(0).toFixed(1)} L${padL},${y(0).toFixed(1)} Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => maxBal * f);
  const xTicks = [0, 0.5, 1].map((f) => Math.round(maxMonth * f));

  return (
    <div className="fp-chart">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="primFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#16a34a" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#16a34a" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* gridlines + y labels */}
        {yTicks.map((v, i) => (
          <g key={i}>
            <line x1={padL} y1={y(v)} x2={W - padR} y2={y(v)} stroke="#e4e0d4" strokeWidth="1" />
            <text x={padL - 8} y={y(v) + 3} textAnchor="end" fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#9aa89a">
              {v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${Math.round(v)}`}
            </text>
          </g>
        ))}

        {/* x labels */}
        {xTicks.map((m, i) => (
          <text key={i} x={x(m)} y={H - 10} textAnchor={i === 0 ? "start" : i === xTicks.length - 1 ? "end" : "middle"} fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#9aa89a">
            {m === 0 ? "now" : fmtMonths(m)}
          </text>
        ))}

        {/* secondary line (muted) */}
        <path d={path(secondary)} fill="none" stroke="#b9b3a3" strokeWidth="2" strokeDasharray="4 3" />

        {/* primary line (filled, accent) */}
        <path d={area(primary)} fill="url(#primFill)" />
        <path d={path(primary)} fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>

      <div className="fp-chart-legend">
        <span className="fp-legend-item">
          <span className="fp-legend-swatch prim" /> {primaryLabel} · debt-free in {fmtMonths(primary.months)}
        </span>
        <span className="fp-legend-item">
          <span className="fp-legend-swatch sec" /> {secondaryLabel} · {fmtMonths(secondary.months)}, {usd(secondary.totalInterest)} interest
        </span>
      </div>
    </div>
  );
}
