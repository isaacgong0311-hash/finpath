"use client";

import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import ScoreGauge from "./ScoreGauge";

interface Props {
  text: string;
  streaming: boolean;
  hasStarted?: boolean;
}

const FEATURES = [
  { sym: "01", title: "Financial Health Score", desc: "Scored 0–100 with plain-English breakdown." },
  { sym: "02", title: "Personalized Action Plan", desc: "3 specific steps you can take this week." },
  { sym: "03", title: "Debt Payoff Strategy", desc: "Avalanche method — minimize total interest paid." },
  { sym: "04", title: "Emergency Fund Timeline", desc: "Exactly when you hit 3 months of savings." },
];

function parseScore(text: string): { score: number; label: string } | null {
  const m = text.match(/Financial Health Score[:\s]+(\d+)\/100\s*[—–-]\s*([^\n*]+)/);
  if (!m) return null;
  return { score: parseInt(m[1], 10), label: m[2].trim() };
}

export default function AnalysisPanel({ text, streaming, hasStarted }: Props) {
  const [copied, setCopied] = useState(false);

  const scoreData = useMemo(() => parseScore(text), [text]);

  const cleanedText = useMemo(() => {
    if (!scoreData) return text;
    return text
      .replace(/##\s*[^\n]*Financial Health Score[^\n]*\n?/, "")
      .replace(/^\n+/, "");
  }, [text, scoreData]);

  async function handleCopy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className={`fp-term${streaming ? " fp-term-streaming" : ""}`}>
      {/* Terminal title bar */}
      <div className="fp-term-bar">
        <div className="fp-term-dots">
          <span className="fp-term-dot r" />
          <span className="fp-term-dot y" />
          <span className="fp-term-dot g" />
        </div>
        <span className="fp-term-title">finpath — financial-analysis-report.md</span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {text && !streaming && (
            <button onClick={handleCopy} className="fp-copy-btn" title="Copy report">
              {copied ? "✓" : "⎘"}
            </button>
          )}
          <span className={`fp-term-status ${streaming || hasStarted ? "live" : ""}`}>
            {streaming ? "STREAMING" : hasStarted ? "COMPLETE" : "IDLE"}
          </span>
        </div>
      </div>

      <div className="fp-term-body">
        {!text && !streaming && !hasStarted ? (
          /* Idle state */
          <div className="fp-term-idle">
            <span className="fp-term-idle-icon">&#9656;</span>
            <div className="fp-term-idle-text">
              Awaiting budget input…<br />
              Analysis will stream here.
            </div>
            <div style={{ marginTop: 20, width: "100%", maxWidth: 340 }}>
              {FEATURES.map((f) => (
                <div
                  key={f.sym}
                  style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "flex-start",
                    padding: "7px 0",
                    borderBottom: "1px solid #111",
                  }}
                >
                  <span style={{
                    fontFamily: "var(--font-mono)", fontSize: 10,
                    color: "#282828", letterSpacing: "0.06em",
                    flexShrink: 0, paddingTop: 1,
                  }}>
                    [{f.sym}]
                  </span>
                  <div>
                    <div style={{
                      fontFamily: "var(--font-mono)", fontSize: 11,
                      color: "#383838", fontWeight: 600,
                      letterSpacing: "0.04em", marginBottom: 2,
                    }}>
                      {f.title}
                    </div>
                    <div style={{
                      fontFamily: "var(--font-mono)", fontSize: 10,
                      color: "#262626", lineHeight: 1.5,
                    }}>
                      {f.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="fp-prose">
            {scoreData && (
              <ScoreGauge score={scoreData.score} label={scoreData.label} />
            )}
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{cleanedText || " "}</ReactMarkdown>
            {streaming && <span className="fp-cursor" />}
          </div>
        )}
      </div>
    </div>
  );
}
