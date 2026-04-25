import { z } from "zod";

import { SubscriberBehavior } from "@/lib/subscriber-types";

const remoteSubscriberSchema = z.object({
  id: z.string(),
  companyName: z.string(),
  primaryContact: z.string(),
  email: z.string().email(),
  plan: z.enum(["Starter", "Growth", "Scale"]),
  mrr: z.number().positive(),
  contractMonths: z.number().int().nonnegative(),
  lastActiveDays: z.number().nonnegative(),
  weeklySessions: z.number().nonnegative(),
  avgSessionMinutes: z.number().nonnegative(),
  featureAdoption: z.number().min(0).max(1),
  supportTickets30d: z.number().int().nonnegative(),
  npsScore: z.number().min(-100).max(100),
  paymentFailures30d: z.number().int().nonnegative(),
  loginTrend: z.number().min(-1).max(1),
  seatUtilization: z.number().min(0).max(1)
});

const remotePayloadSchema = z.array(remoteSubscriberSchema);

const fallbackDataset: SubscriberBehavior[] = [
  {
    id: "sub_001",
    companyName: "Northstar Commerce",
    primaryContact: "Maya Patel",
    email: "maya@northstarcommerce.com",
    plan: "Scale",
    mrr: 540,
    contractMonths: 11,
    lastActiveDays: 4,
    weeklySessions: 18,
    avgSessionMinutes: 27,
    featureAdoption: 0.84,
    supportTickets30d: 1,
    npsScore: 42,
    paymentFailures30d: 0,
    loginTrend: 0.22,
    seatUtilization: 0.88
  },
  {
    id: "sub_002",
    companyName: "Velvet Cart",
    primaryContact: "Luis Romero",
    email: "luis@velvetcart.io",
    plan: "Growth",
    mrr: 190,
    contractMonths: 3,
    lastActiveDays: 17,
    weeklySessions: 3,
    avgSessionMinutes: 9,
    featureAdoption: 0.31,
    supportTickets30d: 5,
    npsScore: -12,
    paymentFailures30d: 1,
    loginTrend: -0.43,
    seatUtilization: 0.39
  },
  {
    id: "sub_003",
    companyName: "Oakline Supply",
    primaryContact: "Grace Miller",
    email: "grace@oakline.co",
    plan: "Starter",
    mrr: 49,
    contractMonths: 2,
    lastActiveDays: 25,
    weeklySessions: 2,
    avgSessionMinutes: 6,
    featureAdoption: 0.24,
    supportTickets30d: 3,
    npsScore: -35,
    paymentFailures30d: 2,
    loginTrend: -0.61,
    seatUtilization: 0.28
  },
  {
    id: "sub_004",
    companyName: "Pioneer Goods",
    primaryContact: "Trevor Lin",
    email: "trevor@pioneergoods.net",
    plan: "Growth",
    mrr: 220,
    contractMonths: 14,
    lastActiveDays: 6,
    weeklySessions: 10,
    avgSessionMinutes: 19,
    featureAdoption: 0.63,
    supportTickets30d: 2,
    npsScore: 21,
    paymentFailures30d: 0,
    loginTrend: 0.08,
    seatUtilization: 0.71
  },
  {
    id: "sub_005",
    companyName: "Ridge & Rail",
    primaryContact: "Anika Singh",
    email: "anika@ridgeandrail.com",
    plan: "Scale",
    mrr: 670,
    contractMonths: 5,
    lastActiveDays: 13,
    weeklySessions: 4,
    avgSessionMinutes: 11,
    featureAdoption: 0.42,
    supportTickets30d: 7,
    npsScore: -5,
    paymentFailures30d: 1,
    loginTrend: -0.28,
    seatUtilization: 0.52
  },
  {
    id: "sub_006",
    companyName: "Mariner Labs",
    primaryContact: "Evan Brooks",
    email: "evan@marinerlabs.ai",
    plan: "Growth",
    mrr: 240,
    contractMonths: 9,
    lastActiveDays: 5,
    weeklySessions: 13,
    avgSessionMinutes: 22,
    featureAdoption: 0.75,
    supportTickets30d: 1,
    npsScore: 48,
    paymentFailures30d: 0,
    loginTrend: 0.29,
    seatUtilization: 0.82
  },
  {
    id: "sub_007",
    companyName: "Sparrow Avenue",
    primaryContact: "Claire Moss",
    email: "claire@sparrowavenue.co",
    plan: "Starter",
    mrr: 69,
    contractMonths: 1,
    lastActiveDays: 21,
    weeklySessions: 1,
    avgSessionMinutes: 4,
    featureAdoption: 0.16,
    supportTickets30d: 4,
    npsScore: -44,
    paymentFailures30d: 1,
    loginTrend: -0.7,
    seatUtilization: 0.19
  },
  {
    id: "sub_008",
    companyName: "Vertex Threads",
    primaryContact: "Jordan Kim",
    email: "jordan@vertexthreads.com",
    plan: "Growth",
    mrr: 210,
    contractMonths: 6,
    lastActiveDays: 8,
    weeklySessions: 8,
    avgSessionMinutes: 15,
    featureAdoption: 0.56,
    supportTickets30d: 2,
    npsScore: 17,
    paymentFailures30d: 0,
    loginTrend: -0.06,
    seatUtilization: 0.66
  },
  {
    id: "sub_009",
    companyName: "Astra Home",
    primaryContact: "Noah Rivera",
    email: "noah@astrahome.io",
    plan: "Scale",
    mrr: 590,
    contractMonths: 18,
    lastActiveDays: 2,
    weeklySessions: 20,
    avgSessionMinutes: 31,
    featureAdoption: 0.9,
    supportTickets30d: 0,
    npsScore: 63,
    paymentFailures30d: 0,
    loginTrend: 0.35,
    seatUtilization: 0.94
  },
  {
    id: "sub_010",
    companyName: "Cedar Forge",
    primaryContact: "Nina Flores",
    email: "nina@cedarforge.shop",
    plan: "Growth",
    mrr: 175,
    contractMonths: 4,
    lastActiveDays: 12,
    weeklySessions: 5,
    avgSessionMinutes: 12,
    featureAdoption: 0.39,
    supportTickets30d: 6,
    npsScore: -18,
    paymentFailures30d: 0,
    loginTrend: -0.34,
    seatUtilization: 0.47
  },
  {
    id: "sub_011",
    companyName: "Everfield Nutrition",
    primaryContact: "Nadia Ahmed",
    email: "nadia@everfield.co",
    plan: "Starter",
    mrr: 59,
    contractMonths: 8,
    lastActiveDays: 10,
    weeklySessions: 6,
    avgSessionMinutes: 16,
    featureAdoption: 0.58,
    supportTickets30d: 1,
    npsScore: 24,
    paymentFailures30d: 0,
    loginTrend: 0.07,
    seatUtilization: 0.62
  },
  {
    id: "sub_012",
    companyName: "Lunar Atlas",
    primaryContact: "Parker Wells",
    email: "parker@lunaratlas.dev",
    plan: "Scale",
    mrr: 720,
    contractMonths: 7,
    lastActiveDays: 15,
    weeklySessions: 4,
    avgSessionMinutes: 10,
    featureAdoption: 0.36,
    supportTickets30d: 8,
    npsScore: -21,
    paymentFailures30d: 2,
    loginTrend: -0.4,
    seatUtilization: 0.45
  }
];

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timed out while fetching analytics data.")), ms);
    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((error) => {
        clearTimeout(timer);
        reject(error);
      });
  });
}

async function fetchRemoteAnalyticsData(): Promise<SubscriberBehavior[] | null> {
  const endpoint = process.env.ANALYTICS_API_URL;
  if (!endpoint) {
    return null;
  }

  try {
    const response = await withTimeout(
      fetch(endpoint, {
        method: "GET",
        headers: {
          Authorization: process.env.ANALYTICS_API_KEY
            ? `Bearer ${process.env.ANALYTICS_API_KEY}`
            : "",
          "Content-Type": "application/json"
        },
        cache: "no-store"
      }),
      3500
    );

    if (!response.ok) {
      return null;
    }

    const payload = await response.json();
    const parsed = remotePayloadSchema.safeParse(payload);
    if (!parsed.success) {
      return null;
    }

    return parsed.data;
  } catch {
    return null;
  }
}

export async function getSubscriberBehaviorSnapshot(): Promise<SubscriberBehavior[]> {
  const remoteRows = await fetchRemoteAnalyticsData();
  return remoteRows ?? fallbackDataset;
}
