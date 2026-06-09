"use client";

import type { HealthScore } from "@/lib/finance";

interface Res {
  tag: string;
  title: string;
  desc: string;
  url: string;
}

const BY_LEVEL: Record<"critical" | "building" | "strong", Res[]> = {
  critical: [
    {
      tag: "Emergency help",
      title: "211.org — Local Assistance Finder",
      desc: "Find emergency financial help, food banks, and crisis programs in your ZIP code. Free, immediate.",
      url: "https://www.211.org",
    },
    {
      tag: "Debt relief",
      title: "NFCC — Free Credit Counseling",
      desc: "Nonprofit counselors who can negotiate with creditors and create a debt management plan — at no cost to you.",
      url: "https://www.nfcc.org",
    },
    {
      tag: "Gov guide",
      title: "CFPB — Dealing with Debt",
      desc: "Official government guide on your rights, dealing with collectors, and options when you're overwhelmed.",
      url: "https://www.consumerfinance.gov/consumer-tools/debt-collection/",
    },
  ],
  building: [
    {
      tag: "Budgeting",
      title: "CFPB Consumer Tools",
      desc: "Free worksheets, calculators, and step-by-step guides from the Consumer Financial Protection Bureau.",
      url: "https://www.consumerfinance.gov/consumer-tools/",
    },
    {
      tag: "Savings",
      title: "CFPB — Building an Emergency Fund",
      desc: "Practical steps to build your first $1,000 buffer and grow it to 3 months of expenses.",
      url: "https://www.consumerfinance.gov/about-us/blog/how-to-build-emergency-fund/",
    },
    {
      tag: "Banking",
      title: "FDIC Money Smart",
      desc: "Free financial education program covering budgeting, banking, and credit — from the federal deposit insurer.",
      url: "https://www.fdic.gov/consumers/consumer/moneysmart/",
    },
  ],
  strong: [
    {
      tag: "Investing",
      title: "IRS — Roth IRA Basics",
      desc: "After high-interest debt is cleared, a Roth IRA is often the highest-leverage financial move. Start here.",
      url: "https://www.irs.gov/retirement-plans/roth-iras",
    },
    {
      tag: "Free filing",
      title: "IRS Free File",
      desc: "File your federal taxes free if you qualify. Earned income and child tax credits can add thousands to your refund.",
      url: "https://www.irs.gov/filing/free-file-do-your-federal-taxes-for-free",
    },
    {
      tag: "Literacy",
      title: "MyMoney.gov",
      desc: "Official U.S. government financial literacy portal — budgeting, credit, savings, homeownership, and retirement.",
      url: "https://www.mymoney.gov",
    },
  ],
};

function scoreLevel(score: number): "critical" | "building" | "strong" {
  return score < 50 ? "critical" : score < 70 ? "building" : "strong";
}

function heading(score: number): string {
  if (score < 50) return "Free resources for your situation";
  if (score < 70) return "Free tools to keep building";
  return "Next steps to grow";
}

export default function ResourcePanel({ health }: { health: HealthScore }) {
  const resources = BY_LEVEL[scoreLevel(health.score)];
  return (
    <div className="fp-plan-card fp-res-card">
      <div className="fp-plan-card-hd">
        <span className="fp-plan-card-title">{heading(health.score)}</span>
        <span className="fp-plan-card-tag">free · no sign-up required</span>
      </div>
      <div className="fp-res-grid">
        {resources.map((r) => (
          <a
            key={r.url}
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="fp-res-item"
          >
            <span className="fp-res-tag">{r.tag}</span>
            <span className="fp-res-title">{r.title}</span>
            <span className="fp-res-desc">{r.desc}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
