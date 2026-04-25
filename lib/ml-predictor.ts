import { Matrix, inverse } from "ml-matrix";

import { SubscriberBehavior } from "@/lib/subscriber-types";

interface TrainingRow {
  features: number[];
  churned: number;
}

export interface ChurnPrediction {
  subscriber: SubscriberBehavior;
  probability: number;
  confidence: number;
}

const sigmoid = (value: number): number => 1 / (1 + Math.exp(-value));

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

function extractFeatures(subscriber: SubscriberBehavior): number[] {
  const inactivity = clamp(subscriber.lastActiveDays / 30, 0, 2.5);
  const lowSessionDepth = clamp((8 - subscriber.weeklySessions) / 8, 0, 2);
  const lowAdoption = clamp(1 - subscriber.featureAdoption, 0, 1.5);
  const supportPressure = clamp(subscriber.supportTickets30d / 7, 0, 2);
  const paymentRisk = clamp(subscriber.paymentFailures30d / 2, 0, 2);
  const lowSentiment = clamp((15 - subscriber.npsScore) / 100, 0, 2);
  const declineRisk = clamp(-subscriber.loginTrend * 2.2, 0, 2);
  const underutilization = clamp(1 - subscriber.seatUtilization, 0, 1.5);
  const shortContract = clamp((6 - subscriber.contractMonths) / 6, 0, 1.5);

  return [
    inactivity,
    lowSessionDepth,
    lowAdoption,
    supportPressure,
    paymentRisk,
    lowSentiment,
    declineRisk,
    underutilization,
    shortContract,
    1
  ];
}

const trainingSet: TrainingRow[] = [
  {
    features: [0.2, 0.1, 0.12, 0.1, 0, 0, 0, 0.15, 0.1, 1],
    churned: 0
  },
  {
    features: [0.6, 0.45, 0.3, 0.25, 0, 0.2, 0.3, 0.3, 0.2, 1],
    churned: 0
  },
  {
    features: [0.9, 0.85, 0.7, 0.75, 0.6, 0.55, 0.9, 0.7, 0.8, 1],
    churned: 1
  },
  {
    features: [1.2, 0.9, 0.82, 0.65, 1, 0.7, 1.1, 0.9, 0.9, 1],
    churned: 1
  },
  {
    features: [0.5, 0.35, 0.4, 0.2, 0, 0.1, 0.2, 0.2, 0.1, 1],
    churned: 0
  },
  {
    features: [0.95, 0.7, 0.65, 0.8, 0.2, 0.5, 0.9, 0.6, 0.5, 1],
    churned: 1
  },
  {
    features: [0.25, 0.2, 0.2, 0.15, 0, 0, 0, 0.2, 0.15, 1],
    churned: 0
  },
  {
    features: [0.75, 0.6, 0.4, 0.35, 0.4, 0.3, 0.6, 0.45, 0.4, 1],
    churned: 1
  },
  {
    features: [0.15, 0.1, 0.1, 0.1, 0, 0, 0, 0.1, 0.1, 1],
    churned: 0
  },
  {
    features: [1.1, 1, 0.9, 0.9, 0.85, 0.8, 1.25, 0.9, 1.1, 1],
    churned: 1
  },
  {
    features: [0.6, 0.4, 0.3, 0.4, 0.2, 0.25, 0.45, 0.35, 0.35, 1],
    churned: 0
  },
  {
    features: [0.82, 0.66, 0.55, 0.5, 0.4, 0.35, 0.8, 0.55, 0.6, 1],
    churned: 1
  }
];

function trainWeights(): number[] {
  const x = new Matrix(trainingSet.map((row) => row.features));
  const y = Matrix.columnVector(trainingSet.map((row) => row.churned));

  const xt = x.transpose();
  const ridge = Matrix.eye(x.columns, x.columns).mul(0.08);
  ridge.set(x.columns - 1, x.columns - 1, 0);

  const inverseMatrix = inverse(xt.mmul(x).add(ridge));
  const weights = inverseMatrix.mmul(xt).mmul(y);
  return weights.to1DArray();
}

const learnedWeights = trainWeights();

function linearScore(features: number[]): number {
  return features.reduce((sum, feature, index) => sum + feature * (learnedWeights[index] ?? 0), 0);
}

function confidenceFromProbability(probability: number): number {
  const distanceFromMiddle = Math.abs(probability - 0.5) * 2;
  return clamp(0.58 + distanceFromMiddle * 0.38, 0.58, 0.96);
}

export function predictSubscriberChurn(subscriber: SubscriberBehavior): ChurnPrediction {
  const features = extractFeatures(subscriber);
  const score = linearScore(features);
  const probability = clamp(sigmoid((score - 0.52) * 2.8), 0.03, 0.98);
  const confidence = confidenceFromProbability(probability);

  return {
    subscriber,
    probability,
    confidence
  };
}

export function predictChurnBatch(subscribers: SubscriberBehavior[]): ChurnPrediction[] {
  return subscribers.map((subscriber) => predictSubscriberChurn(subscriber));
}
