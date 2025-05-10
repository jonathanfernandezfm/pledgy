import { env } from "@/env";
import { db } from "@/server/db";
import logger from "@/server/logger";
import { type NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(env.STRIPE_SECRET_KEY);
const endpointSecret = env.STRIPE_WEBHOOK_SECRET;

export async function POST(request: NextRequest) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");
  let event;

  try {
    event = stripe.webhooks.constructEvent(body, sig!, endpointSecret);
  } catch (err: any) {
    console.error("Error verifying webhook signature:", err);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  // Handle the event
  switch (event.type) {
    case "customer.subscription.updated":
      const product = await stripe.products.retrieve(event.data.object.items.data[0]?.price.product as string);
      await handleSubscriptionUpdated(event.data.object, product);
      break;
    case "customer.subscription.deleted":
      const product2 = await stripe.products.retrieve(event.data.object.items.data[0]?.price.product as string);
      await handleSubscriptionDeleted(event.data.object, product2);
      break;
    case "invoice.payment_succeeded":
      await handleInvoicePaid(event.data.object);
      break;
    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  return NextResponse.json({ received: true });
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription, product: Stripe.Product) {
  try {
    await db.user.update({
      where: { stripeCustomerId: subscription.customer as string },
      data: {
        stripeSubscriptionId: subscription.id,
        subscriptionStatus: subscription.status,
        stripeSubscriptionName: product.name,
      },
    });
    logger.info("Subscription updated:", { id: subscription.id });
  } catch (error) {
    logger.error("Error updating subscription:", error);
    return;
  }
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription, product: Stripe.Product) {
  try {
    await db.user.update({
      where: { stripeCustomerId: subscription.customer as string },
      data: {
        stripeSubscriptionId: subscription.id,
        subscriptionStatus: subscription.status,
        stripeSubscriptionName: product.name,
      },
    });
    logger.info("Subscription deleted:", { id: subscription.id });
  } catch (error) {
    logger.error("Error deleting subscription:", error);
    return;
  }
}

async function handleInvoicePaid(invoice: Stripe.Invoice) {
  // Update the user's payment status in your database
  // You might want to extend the user's access period
  console.log("Invoice paid:", invoice.id);
}

export const config = {
  api: {
    bodyParser: false,
  },
};
