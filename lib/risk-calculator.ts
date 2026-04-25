import { addDays, formatISO } from "date-fns";

import { ChurnPrediction } from "@/lib/ml-predictor";
import {
  InterventionSuggestion,
  RiskAssessment,
  RiskTier,
  SubscriberBehavior
} from "@/lib/subscriber-types";

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

function resolveRiskTier(probability: number): RiskTier {
  if (probability >= 0.78) return "critical";
  if (probability >= 0.62) return "high";
  if (probability >= 0.4) return "medium";
  return "low";
}

function resolveChurnWindow(tier: RiskTier): [number, number] {
  switch (tier) {
    case "critical":
      return [30, 38];
    case "high":
      return [34, 46];
    case "medium":
      return [42, 58];
    default:
      return [55, 75];
  }
}

function buildSignals(subscriber: SubscriberBehavior): string[] {
  const signals: string[] = [];

  if (subscriber.lastActiveDays > 14) {
    signals.push(`No product activity for ${subscriber.lastActiveDays} days.`);
  }
  if (subscriber.loginTrend < -0.25) {
    signals.push("Weekly login trend dropped sharply over the last month.");
  }
  if (subscriber.featureAdoption < 0.45) {
    signals.push("Core feature adoption is below healthy benchmark.");
  }
  if (subscriber.supportTickets30d >= 4) {
    signals.push("Support load is elevated, indicating unresolved friction.");
  }
  if (subscriber.npsScore < 10) {
    signals.push("Customer sentiment is neutral-to-negative from NPS feedback.");
  }
  if (subscriber.paymentFailures30d > 0) {
    signals.push("Recent payment failures increase involuntary churn risk.");
  }

  if (signals.length === 0) {
    signals.push("Usage and sentiment are currently stable.");
  }

  return signals.slice(0, 4);
}

function buildInterventions(
  subscriber: SubscriberBehavior,
  tier: RiskTier,
  probability: number
): InterventionSuggestion[] {
  const suggestions: InterventionSuggestion[] = [
    {
      id: `${subscriber.id}-success-review`,
      title: "Schedule a 20-minute success review",
      rationale:
        "A short strategy call uncovers adoption blockers and resets value alignment before renewal conversations.",
      channel: "success-call",
      expectedRetentionLift: clamp(0.08 + probability * 0.14, 0.09, 0.2),
      dueInDays: tier === "critical" ? 2 : 5,
      priority: 1
    },
    {
      id: `${subscriber.id}-activation-email`,
      title: "Send a tailored activation playbook",
      rationale:
        "Personalized onboarding steps tied to unused features increase time-to-value and improve engagement depth.",
      channel: "email",
      expectedRetentionLift: clamp(0.05 + (1 - subscriber.featureAdoption) * 0.12, 0.05, 0.17),
      dueInDays: tier === "critical" ? 1 : 3,
      priority: 1
    },
    {
      id: `${subscriber.id}-inapp-nudge`,
      title: "Deploy in-app nudge for key workflows",
      rationale:
        "In-product prompts capture users while active and guide them to retention-driving actions.",
      channel: "in-app",
      expectedRetentionLift: clamp(0.04 + Math.max(-subscriber.loginTrend, 0) * 0.1, 0.04, 0.13),
      dueInDays: 3,
      priority: 2
    }
  ];

  if (subscriber.paymentFailures30d > 0) {
    suggestions.push({
      id: `${subscriber.id}-billing-rescue`,
      title: "Trigger billing rescue sequence",
      rationale:
        "A payment update reminder with one-click billing portal access prevents avoidable involuntary churn.",
      channel: "offer",
      expectedRetentionLift: 0.22,
      dueInDays: 1,
      priority: 1
    });
  }

  if (tier === "critical") {
    suggestions.push({
      id: `${subscriber.id}-bridge-offer`,
      title: "Offer a 30-day bridge discount with adoption milestones",
      rationale:
        "A time-boxed incentive protects revenue while the team rebuilds engagement through clear usage goals.",
      channel: "offer",
      expectedRetentionLift: 0.18,
      dueInDays: 2,
      priority: 2
    });
  }

  return suggestions
    .sort((a, b) => a.priority - b.priority || b.expectedRetentionLift - a.expectedRetentionLift)
    .slice(0, 4);
}

export function assessPrediction(prediction: ChurnPrediction): RiskAssessment {
  const { subscriber, probability, confidence } = prediction;
  const riskTier = resolveRiskTier(probability);
  const [churnWindowStartDays, churnWindowEndDays] = resolveChurnWindow(riskTier);
  const topSignals = buildSignals(subscriber);
  const interventions = buildInterventions(subscriber, riskTier, probability);
  const estimatedRevenueAtRisk = Math.round(subscriber.mrr * probability * 2.1);

  return {
    subscriber,
    cancellationProbability: probability,
    confidence,
    riskTier,
    churnWindowStartDays,
    churnWindowEndDays,
    estimatedRevenueAtRisk,
    topSignals,
    interventions
  };
}

export function buildPredictionSummary(results: RiskAssessment[]) {
  const atRisk = results.filter((item) => item.riskTier === "high" || item.riskTier === "critical");

  const totalMrrAtRisk = atRisk.reduce((sum, item) => sum + item.estimatedRevenueAtRisk, 0);
  const avgCancellationProbability =
    results.reduce((sum, item) => sum + item.cancellationProbability, 0) / Math.max(results.length, 1);

  return {
    subscriberCount: results.length,
    atRiskCount: atRisk.length,
    criticalCount: results.filter((item) => item.riskTier === "critical").length,
    totalMrrAtRisk,
    avgCancellationProbability
  };
}

export function getInterventionTimelineWindow(): { from: string; to: string } {
  const now = new Date();
  return {
    from: formatISO(now),
    to: formatISO(addDays(now, 14))
  };
}
