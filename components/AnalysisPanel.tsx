"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Props {
  text: string;
  streaming: boolean;
  hasStarted?: boolean;
}

const FEATURES = [
  { sym: "01", title: "Transparent Health Score", desc: "0–100 from a rubric you can audit — not an AI guess." },
  { sym: "02", title: "Debt Payoff Simulation", desc: "Avalanche vs snowball, computed month-by-month." },
  { sym: "03", title: "Interactive Planner", desc: "Drag the payment slider, watch the timeline recompute." },
  { sym: "04", title: "AI Coaching Narrative", desc: "Plain-English guidance grounded in your real numbers." },
];

export default function AnalysisPanel({ text, streaming, hasStarted }: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className={`fp-term${streaming ? " fp-term-streaming" : ""}`}>
      <div className="fp-term-bar">
        <div className="fp-term-dots">
          <span className="fp-term-dot r" />
          <span className="fp-term-dot y" />
          <span className="fp-term-dot g" />
        </div>
        <span className="fp-term-title">finpath — ai-coach.md</span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {text && !streaming && (
            <button onClick={handleCopy} className="fp-copy-btn" title="Copy">
              {copied ? "✓" : "⎘"}
            </button>
          )}
          <span className={`fp-term-status ${streaming || hasStarted ? "live" : ""}`}>
            {streaming ? "COACHING" : hasStarted ? "COMPLETE" : "IDLE"}
          </span>
        </div>
      </div>

      <div className="fp-term-body">
        {!text && !streaming && !hasStarted ? (
          <div className="fp-term-idle">
            <span className="fp-term-idle-icon">&#9656;</span>
            <div className="fp-term-idle-text">
              Enter your budget to begin.<br />
              The engine computes; the AI coaches.
            </div>
            <div style={{ marginTop: 20, width: "100%", maxWidth: 360 }}>
              {FEATURES.map((f) => (
                <div key={f.sym} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "7px 0", borderBottom: "1px solid #111" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "#6b7a62", letterSpacing: "0.06em", flexShrink: 0, paddingTop: 1 }}>
                    [{f.sym}]
                  </span>
                  <div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "#9cb894", fontWeight: 600, letterSpacing: "0.04em", marginBottom: 2 }}>
                      {f.title}
                    </div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "#6b7a62", lineHeight: 1.5 }}>
                      {f.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="fp-prose">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{text || " "}</ReactMarkdown>
            {streaming && <span className="fp-cursor" />}
          </div>
        )}
      </div>
    </div>
  );
}
