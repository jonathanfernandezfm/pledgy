"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { usePostHog } from "posthog-js/react";

/**
 * Identifies the user to PostHog on the client once authenticated
 * and resets the anonymous user on logout.
 */
export function PostHogIdentify() {
  const { data: session, status } = useSession();
  const posthog = usePostHog();
  const lastIdentifiedId = useRef<string | undefined>();

  useEffect(() => {
    if (!posthog) return;

    if (status === "authenticated" && session?.user) {
      const distinctId = session.user.email ?? undefined;
      if (!distinctId) return;

      // Avoid duplicate identify calls for the same user
      const currentDistinct = (posthog as any).get_distinct_id?.() as string | undefined;
      if (lastIdentifiedId.current === distinctId && currentDistinct === distinctId) return;

      posthog.identify(distinctId, {
        email: session.user.email ?? undefined,
        name: session.user.name ?? undefined,
      });
      lastIdentifiedId.current = distinctId;
    } else if (status === "unauthenticated") {
      posthog.reset();
      lastIdentifiedId.current = undefined;
    }
  }, [posthog, status, session?.user?.email, session?.user?.name]);

  return null;
}
