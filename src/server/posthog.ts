import { env } from "@/env";
import { PostHog } from "posthog-node";

const createPosthogClient = () =>
  new PostHog(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
    host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    flushAt: 1,
    flushInterval: 0,
  });

const globalForPostHog = globalThis as unknown as {
  posthog: ReturnType<typeof createPosthogClient> | undefined;
};

export const posthog = globalForPostHog.posthog ?? createPosthogClient();

if (env.NODE_ENV !== "production") globalForPostHog.posthog = posthog;
