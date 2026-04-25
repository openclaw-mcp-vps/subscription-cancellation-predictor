import { NextRequest, NextResponse } from "next/server";

import { getSubscriberBehaviorSnapshot } from "@/lib/analytics-connector";
import { ACCESS_COOKIE_NAME, verifyAccessToken } from "@/lib/access-control";
import { predictChurnBatch } from "@/lib/ml-predictor";
import { assessPrediction, buildPredictionSummary } from "@/lib/risk-calculator";
import { PredictionResponse } from "@/lib/subscriber-types";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
  const access = verifyAccessToken(token);

  if (!access.valid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const subscribers = await getSubscriberBehaviorSnapshot();
  const predictions = predictChurnBatch(subscribers)
    .map((prediction) => assessPrediction(prediction))
    .sort((a, b) => b.cancellationProbability - a.cancellationProbability);

  const payload: PredictionResponse = {
    generatedAt: new Date().toISOString(),
    summary: buildPredictionSummary(predictions),
    predictions
  };

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      "Cache-Control": "no-store"
    }
  });
}
