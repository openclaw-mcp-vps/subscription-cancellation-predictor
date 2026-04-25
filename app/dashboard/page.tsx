import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Activity, ShieldAlert } from "lucide-react";

import { PredictionDashboard } from "@/components/PredictionDashboard";
import { ACCESS_COOKIE_NAME, verifyAccessToken } from "@/lib/access-control";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Subscriber churn risk dashboard with account-level cancellation forecasts and intervention recommendations."
};

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  const access = verifyAccessToken(token);

  if (!access.valid) {
    redirect("/?paywall=1");
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200">
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            Churn prediction control center
          </p>
          <h1 className="mt-3 text-2xl font-bold text-slate-100 sm:text-3xl">
            Predictive retention dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Signed in as {access.email}. Focus first on critical and high-risk accounts to prevent
            next-cycle cancellations.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm text-slate-100 transition hover:bg-slate-700"
        >
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          Back to plans
        </Link>
      </header>

      <PredictionDashboard />
    </main>
  );
}
