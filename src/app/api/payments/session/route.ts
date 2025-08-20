import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { posthog } from "@/server/posthog";
import { stripe } from "@/server/stripe";
import { type NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const { sessionId } = await request.json();
  const authSession = await auth();

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId as string);
    const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
    const product = await stripe.products.retrieve(subscription.items.data[0]?.price.product as string);

    if (session.payment_status === "paid") {
      posthog.capture({
        distinctId: authSession?.user.email ?? authSession?.user.id ?? "unknown",
        event: "upgraded_subscription",
        properties: {
          plan: product?.name,
        },
      });

      await db.user.update({
        where: { id: authSession?.user.id },
        data: {
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: session.subscription as string,
          stripeSubscriptionName: product?.name,
          subscriptionStatus: "active",
        },
      });
    }

    return NextResponse.json({ session, product });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
