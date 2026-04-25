import { AlertTriangle, CircleDot, TrendingDown } from "lucide-react";

import { InterventionSuggestions } from "@/components/InterventionSuggestions";
import { RiskAssessment, RiskTier } from "@/lib/subscriber-types";

const tierStyles: Record<RiskTier, { pill: string; border: string; label: string }> = {
  critical: {
    pill: "bg-red-500/15 text-red-300 border-red-400/40",
    border: "border-red-400/30",
    label: "Critical"
  },
  high: {
    pill: "bg-orange-500/15 text-orange-300 border-orange-400/40",
    border: "border-orange-400/20",
    label: "High"
  },
  medium: {
    pill: "bg-yellow-500/15 text-yellow-300 border-yellow-400/30",
    border: "border-yellow-400/20",
    label: "Medium"
  },
  low: {
    pill: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
    border: "border-emerald-400/20",
    label: "Low"
  }
};

interface CustomerRiskCardProps {
  assessment: RiskAssessment;
}

export function CustomerRiskCard({ assessment }: CustomerRiskCardProps) {
  const tier = tierStyles[assessment.riskTier];

  return (
    <article className={`rounded-2xl border bg-slate-900/70 p-5 ${tier.border}`}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-100">{assessment.subscriber.companyName}</h3>
          <p className="text-sm text-slate-400">
            {assessment.subscriber.primaryContact} · {assessment.subscriber.email}
          </p>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${tier.pill}`}>
          {tier.label} risk
        </span>
      </header>

      <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
          <p className="text-xs uppercase tracking-wide text-slate-500">Cancellation probability</p>
          <p className="mt-1 text-2xl font-bold text-slate-100">
            {Math.round(assessment.cancellationProbability * 100)}%
          </p>
          <p className="text-xs text-slate-400">
            {assessment.churnWindowStartDays}-{assessment.churnWindowEndDays} day window
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
          <p className="text-xs uppercase tracking-wide text-slate-500">Revenue at risk</p>
          <p className="mt-1 text-2xl font-bold text-slate-100">${assessment.estimatedRevenueAtRisk}</p>
          <p className="text-xs text-slate-400">Projected over next two billing cycles</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
          <p className="text-xs uppercase tracking-wide text-slate-500">Model confidence</p>
          <p className="mt-1 text-2xl font-bold text-slate-100">{Math.round(assessment.confidence * 100)}%</p>
          <p className="text-xs text-slate-400">Calibrated from signal separation</p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/50 p-3">
        <p className="mb-2 text-sm font-medium text-slate-200">Primary churn signals</p>
        <ul className="space-y-2 text-sm text-slate-300">
          {assessment.topSignals.map((signal) => (
            <li key={signal} className="flex items-start gap-2">
              <CircleDot className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <span>{signal}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-100">
          <TrendingDown className="h-4 w-4 text-emerald-300" aria-hidden="true" />
          Recommended interventions
        </div>
        <InterventionSuggestions suggestions={assessment.interventions} />
      </div>

      {assessment.riskTier === "critical" ? (
        <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          Immediate owner assignment recommended within 24 hours.
        </div>
      ) : null}
    </article>
  );
}
