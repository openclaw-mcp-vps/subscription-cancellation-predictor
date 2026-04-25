import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowRight, BarChart3, BellRing, ShieldCheck, Sparkles, TriangleAlert } from "lucide-react";

import { UnlockAccessForm } from "@/components/UnlockAccessForm";
import { ACCESS_COOKIE_NAME, verifyAccessToken } from "@/lib/access-control";

const faqEntries = [
  {
    question: "How are churn predictions generated?",
    answer:
      "The model scores each subscriber on behavioral drift, product adoption depth, support friction, billing risk, and sentiment signals. It then estimates cancellation likelihood 30-60 days ahead and prioritizes actions with expected retention lift."
  },
  {
    question: "Do I need engineering work to get value?",
    answer:
      "No. You can start with exported customer behavior snapshots and Stripe events, then layer in analytics API syncs as your team matures. The dashboard remains useful even with partial data."
  },
  {
    question: "Who should own this workflow internally?",
    answer:
      "Most teams assign this to customer success or founder-led ops. The highest-impact setup is a weekly churn review where one owner executes the top interventions for high-risk accounts."
  },
  {
    question: "What happens after I pay?",
    answer:
      "Stripe Payment Link checkout grants access through a secure cookie once the webhook confirms your purchase email. You can then open the full prediction dashboard and API-backed recommendations."
  }
];

export default async function Home({
  searchParams
}: {
  searchParams: Promise<{ paywall?: string }>;
}) {
  const params = await searchParams;
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  const hasAccess = verifyAccessToken(accessToken).valid;

  const paymentLink = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK;

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <header className="mb-16 rounded-3xl border border-slate-800 bg-slate-900/75 p-8 shadow-[0_28px_70px_-50px_rgba(0,0,0,0.9)] md:p-10">
        <div className="grid gap-10 md:grid-cols-[1.2fr_0.8fr] md:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Predict which subscribers will cancel next
            </p>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight text-slate-100 sm:text-5xl">
              Stop reacting to churn after it happens.
              <span className="block text-emerald-300">Intervene 30-60 days earlier.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
              Subscription Cancellation Predictor analyzes engagement drift, billing signals, and
              support friction to flag at-risk customers before they leave. Your team gets a clear
              risk list with intervention playbooks, so retention becomes a proactive operating
              system instead of a post-mortem.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              {paymentLink ? (
                <a
                  href={paymentLink}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                  target="_blank"
                  rel="noreferrer"
                >
                  Start for $19/mo
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <span className="inline-flex items-center rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">
                  Set `NEXT_PUBLIC_STRIPE_PAYMENT_LINK` to enable checkout.
                </span>
              )}

              <Link
                href={hasAccess ? "/dashboard" : "#unlock-access"}
                className="inline-flex items-center rounded-xl border border-slate-700 bg-slate-800/80 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-700"
              >
                {hasAccess ? "Open dashboard" : "I already purchased"}
              </Link>
            </div>

            {params.paywall === "1" ? (
              <p className="mt-4 inline-flex items-center gap-2 rounded-lg border border-orange-400/35 bg-orange-500/15 px-3 py-2 text-sm text-orange-100">
                <TriangleAlert className="h-4 w-4" aria-hidden="true" />
                Dashboard access requires a confirmed purchase email.
              </p>
            ) : null}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-6">
            <p className="text-xs uppercase tracking-wide text-slate-500">Why this matters</p>
            <p className="mt-2 text-2xl font-bold text-slate-100">Churn is 5x more expensive than retention.</p>
            <p className="mt-3 text-sm text-slate-300">
              Most SaaS teams see the cancellation only when the invoice fails or the account closes.
              By then, the warning signs were already visible in usage drop-off and unresolved friction.
            </p>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <dt className="text-slate-400">Prediction horizon</dt>
                <dd className="text-lg font-semibold text-slate-100">30-60 days</dd>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <dt className="text-slate-400">Primary audience</dt>
                <dd className="text-lg font-semibold text-slate-100">SaaS founders and subscription ops teams</dd>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <dt className="text-slate-400">Monthly price</dt>
                <dd className="text-lg font-semibold text-slate-100">$19/mo</dd>
              </div>
            </dl>
          </div>
        </div>
      </header>

      <section className="mb-14 grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
          <BarChart3 className="h-5 w-5 text-emerald-300" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold text-slate-100">Behavior-first risk scoring</h2>
          <p className="mt-2 text-sm text-slate-300">
            Correlates usage depth, login velocity, feature adoption, and billing events into a single
            cancellation probability for every subscriber.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
          <BellRing className="h-5 w-5 text-cyan-300" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold text-slate-100">Prioritized interventions</h2>
          <p className="mt-2 text-sm text-slate-300">
            Suggests the next best action per account, including timing, channel, and expected
            retention lift, so your team acts before churn hardens.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
          <ShieldCheck className="h-5 w-5 text-violet-300" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold text-slate-100">Paywalled production dashboard</h2>
          <p className="mt-2 text-sm text-slate-300">
            Access is locked by secure cookie after Stripe purchase verification, so paying customers
            get the full analytics dashboard while your offer remains protected.
          </p>
        </article>
      </section>

      <section className="mb-14 rounded-3xl border border-slate-800 bg-slate-900/65 p-6 md:p-8">
        <h2 className="text-2xl font-bold text-slate-100">Pricing</h2>
        <p className="mt-2 max-w-2xl text-slate-300">
          Built for lean teams who need retention intelligence without enterprise implementation
          overhead.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-[1fr_0.9fr]">
          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-5">
            <p className="text-sm text-emerald-200">Subscription Cancellation Predictor</p>
            <p className="mt-1 text-4xl font-extrabold text-slate-50">
              $19
              <span className="text-base font-medium text-slate-300">/month</span>
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-200">
              <li>Behavior-driven churn prediction dashboard</li>
              <li>High-risk customer queue with revenue impact</li>
              <li>Intervention suggestions with timing and expected lift</li>
              <li>Stripe webhook-based purchase verification</li>
            </ul>
            <div className="mt-5">
              {paymentLink ? (
                <a
                  href={paymentLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
                >
                  Buy now
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <span className="text-sm text-red-200">Configure payment link in environment variables.</span>
              )}
            </div>
          </div>

          <div id="unlock-access" className="self-start">
            <UnlockAccessForm />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-800 bg-slate-900/65 p-6 md:p-8">
        <h2 className="text-2xl font-bold text-slate-100">FAQ</h2>
        <div className="mt-5 space-y-4">
          {faqEntries.map((entry) => (
            <article key={entry.question} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <h3 className="text-base font-semibold text-slate-100">{entry.question}</h3>
              <p className="mt-2 text-sm text-slate-300">{entry.answer}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
