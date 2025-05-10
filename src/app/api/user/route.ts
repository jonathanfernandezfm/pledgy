import { env } from "@/env";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(env.STRIPE_SECRET_KEY);

export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await db.user.findUnique({
    where: { id: session?.user.id },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  try {
    const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId!);
    const invoices = await stripe.invoices.list({
      customer: user.stripeCustomerId!,
      limit: 5,
    });
    const product = await stripe.products.retrieve(subscription.items.data[0]?.price.product as string);
    return NextResponse.json({ subscription, invoices: invoices.data, product });
  } catch (error: any) {
    return NextResponse.json({});
  }
}
