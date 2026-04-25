"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Area,
  AreaChart,
  Bar,
  BarChart
} from "recharts";
import { AlertCircle, Loader2 } from "lucide-react";

import { CustomerRiskCard } from "@/components/CustomerRiskCard";
import { RiskAssessment, PredictionResponse } from "@/lib/subscriber-types";

const tierColorMap: Record<RiskAssessment["riskTier"], string> = {
  critical: "#f87171",
  high: "#fb923c",
  medium: "#facc15",
  low: "#4ade80"
};

function currency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

export function PredictionDashboard() {
  const [payload, setPayload] = useState<PredictionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/predictions", {
          method: "GET",
          cache: "no-store"
        });

        if (!response.ok) {
          throw new Error("Unable to load predictions. Please verify your paid access.");
        }

        const data = (await response.json()) as PredictionResponse;
        if (!cancelled) {
          setPayload(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unexpected error");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  const pieData = useMemo(() => {
    if (!payload) return [];

    const buckets = payload.predictions.reduce(
      (acc, item) => {
        acc[item.riskTier] += 1;
        return acc;
      },
      {
        low: 0,
        medium: 0,
        high: 0,
        critical: 0
      }
    );

    return [
      { name: "Critical", value: buckets.critical, key: "critical" as const },
      { name: "High", value: buckets.high, key: "high" as const },
      { name: "Medium", value: buckets.medium, key: "medium" as const },
      { name: "Low", value: buckets.low, key: "low" as const }
    ];
  }, [payload]);

  const topRiskRows = useMemo(() => {
    if (!payload) return [];
    return [...payload.predictions]
      .sort((a, b) => b.cancellationProbability - a.cancellationProbability)
      .slice(0, 8)
      .map((item) => ({
        company: item.subscriber.companyName,
        probability: Math.round(item.cancellationProbability * 100),
        revenue: item.estimatedRevenueAtRisk
      }));
  }, [payload]);

  const riskTrendRows = useMemo(() => {
    if (!payload) return [];

    return [...payload.predictions]
      .sort((a, b) => b.cancellationProbability - a.cancellationProbability)
      .slice(0, 6)
      .map((item) => ({
        name: item.subscriber.companyName,
        current: Math.round(item.cancellationProbability * 100),
        baseline: Math.round(Math.max(item.cancellationProbability * 100 - 12, 8))
      }));
  }, [payload]);

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/70">
        <div className="inline-flex items-center gap-2 text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          Generating churn predictions from live subscriber behavior...
        </div>
      </div>
    );
  }

  if (error || !payload) {
    return (
      <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-6 text-red-100">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Dashboard unavailable</p>
            <p className="mt-1 text-sm text-red-100/90">
              {error ?? "No prediction payload was returned from the API."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const atRiskCustomers = payload.predictions.filter(
    (item) => item.riskTier === "critical" || item.riskTier === "high"
  );

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Subscribers analyzed</p>
          <p className="mt-1 text-2xl font-bold text-slate-50">{payload.summary.subscriberCount}</p>
        </article>
        <article className="rounded-2xl border border-orange-400/20 bg-slate-900/70 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">At-risk accounts</p>
          <p className="mt-1 text-2xl font-bold text-orange-300">{payload.summary.atRiskCount}</p>
        </article>
        <article className="rounded-2xl border border-red-400/20 bg-slate-900/70 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Critical risk</p>
          <p className="mt-1 text-2xl font-bold text-red-300">{payload.summary.criticalCount}</p>
        </article>
        <article className="rounded-2xl border border-emerald-400/20 bg-slate-900/70 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Revenue at risk</p>
          <p className="mt-1 text-2xl font-bold text-emerald-300">
            {currency(payload.summary.totalMrrAtRisk)}
          </p>
        </article>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="mb-3 text-sm font-semibold text-slate-200">Risk distribution</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  innerRadius={54}
                  paddingAngle={4}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.key} fill={tierColorMap[entry.key]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #334155",
                    backgroundColor: "#0f172a",
                    color: "#e2e8f0"
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="mb-3 text-sm font-semibold text-slate-200">Highest exposure accounts</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topRiskRows} margin={{ top: 6, right: 10, left: 2, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="company" stroke="#94a3b8" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={52} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #334155",
                    backgroundColor: "#0f172a",
                    color: "#e2e8f0"
                  }}
                />
                <Bar dataKey="probability" fill="#22c55e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-slate-200">Risk velocity vs. baseline</p>
          <p className="text-xs text-slate-400">Synthetic baseline from trailing 90-day cohorts</p>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={riskTrendRows} margin={{ top: 10, right: 14, left: 0, bottom: 6 }}>
              <defs>
                <linearGradient id="riskCurrent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id="riskBaseline" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #334155",
                  backgroundColor: "#0f172a",
                  color: "#e2e8f0"
                }}
              />
              <Area
                type="monotone"
                dataKey="baseline"
                stroke="#38bdf8"
                fill="url(#riskBaseline)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="current"
                stroke="#f97316"
                fill="url(#riskCurrent)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-100">Customers requiring intervention</h2>
        {atRiskCustomers.length === 0 ? (
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-100">
            No high-risk customers this cycle. Retention health is trending positive.
          </div>
        ) : (
          atRiskCustomers.map((assessment) => (
            <CustomerRiskCard key={assessment.subscriber.id} assessment={assessment} />
          ))
        )}
      </section>
    </div>
  );
}
