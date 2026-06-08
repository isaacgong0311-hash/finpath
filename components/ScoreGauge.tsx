"use client";

import { useEffect, useState } from "react";

interface Props {
  score: number;
  label: string;
}

export default function ScoreGauge({ score, label }: Props) {
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    if (score <= 0) return;
    const duration = 1400;
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayed(Math.round(eased * score));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [score]);

  const cx = 70, cy = 72, r = 52;
  const circ = 2 * Math.PI * r;
  const arc = circ * 0.75;
  const progress = (displayed / 100) * arc;

  const color =
    displayed >= 70 ? "#4ade80" : displayed >= 45 ? "#f59e0b" : "#ef4444";

  return (
    <div className="fp-gauge">
      <svg
        width="140"
        height="115"
        viewBox="0 0 140 115"
        style={{ overflow: "visible" }}
      >
        <defs>
          <filter id="score-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Track */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="#0d1f0b"
          strokeWidth="11"
          strokeDasharray={`${arc} ${circ - arc}`}
          strokeLinecap="round"
          transform={`rotate(135, ${cx}, ${cy})`}
        />

        {/* Progress */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={color}
          strokeWidth="11"
          strokeDasharray={`${progress} ${circ - progress}`}
          strokeLinecap="round"
          transform={`rotate(135, ${cx}, ${cy})`}
          filter="url(#score-glow)"
          style={{ transition: "stroke 0.5s ease" }}
        />

        {/* Score number */}
        <text
          x={cx} y={cy + 7}
          textAnchor="middle"
          fill={color}
          fontSize="38"
          fontWeight="800"
          fontFamily="Syne, system-ui, sans-serif"
        >
          {displayed}
        </text>
        <text
          x={cx} y={cy + 23}
          textAnchor="middle"
          fill="#3a5a32"
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.04em"
        >
          / 100
        </text>
      </svg>

      <div className="fp-gauge-label" style={{ color }}>
        {label}
      </div>
    </div>
  );
}
