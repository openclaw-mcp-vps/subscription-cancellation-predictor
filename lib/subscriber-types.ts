export type SubscriptionPlan = "Starter" | "Growth" | "Scale";

export interface SubscriberBehavior {
  id: string;
  companyName: string;
  primaryContact: string;
  email: string;
  plan: SubscriptionPlan;
  mrr: number;
  contractMonths: number;
  lastActiveDays: number;
  weeklySessions: number;
  avgSessionMinutes: number;
  featureAdoption: number;
  supportTickets30d: number;
  npsScore: number;
  paymentFailures30d: number;
  loginTrend: number;
  seatUtilization: number;
}

export type RiskTier = "low" | "medium" | "high" | "critical";

export interface InterventionSuggestion {
  id: string;
  title: string;
  rationale: string;
  channel: "email" | "in-app" | "success-call" | "offer";
  expectedRetentionLift: number;
  dueInDays: number;
  priority: 1 | 2 | 3;
}

export interface RiskAssessment {
  subscriber: SubscriberBehavior;
  cancellationProbability: number;
  confidence: number;
  riskTier: RiskTier;
  churnWindowStartDays: number;
  churnWindowEndDays: number;
  estimatedRevenueAtRisk: number;
  topSignals: string[];
  interventions: InterventionSuggestion[];
}

export interface PredictionResponse {
  generatedAt: string;
  summary: {
    subscriberCount: number;
    atRiskCount: number;
    criticalCount: number;
    totalMrrAtRisk: number;
    avgCancellationProbability: number;
  };
  predictions: RiskAssessment[];
}
