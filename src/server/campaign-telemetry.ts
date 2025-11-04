"use server";

import { posthog } from "@/server/posthog";
import { unstable_cache } from "next/cache";

const DAY_IN_SECONDS = 24 * 60 * 60;

type CampaignTelemetryPayload = {
  campaign: unknown;
  tier: unknown;
  pledge: unknown;
  history: unknown;
};

const payloadBuffer = new Map<string, CampaignTelemetryPayload>();

const captureOncePerDay = unstable_cache(
  async (distinctId: string, identifier: string) => {
    const key = cacheKey(distinctId, identifier);
    const payload = payloadBuffer.get(key);

    if (!payload) {
      return;
    }

    posthog.capture({
      distinctId,
      event: "campaign_data",
      properties: payload,
    });
  },
  ["campaign-telemetry"],
  { revalidate: DAY_IN_SECONDS }
);

const cacheKey = (distinctId: string, identifier: string) => `${distinctId}::${identifier}`;

/**
 * Captures campaign telemetry once per distinctId + campaign identifier within 24h.
 */
export const captureCampaignTelemetry = async ({
  distinctId,
  identifier,
  payload,
}: {
  distinctId: string;
  identifier: string;
  payload: CampaignTelemetryPayload;
}) => {
  const sanitizedDistinctId = distinctId || "unknown";

  if (!identifier) {
    return;
  }

  const key = cacheKey(sanitizedDistinctId, identifier);
  payloadBuffer.set(key, payload);

  try {
    await captureOncePerDay(sanitizedDistinctId, identifier);
  } finally {
    payloadBuffer.delete(key);
  }
};
