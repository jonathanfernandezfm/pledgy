import { auth } from "@/server/auth";
import { db } from "@/server/db";
import logger from "@/server/logger";
import { stripe } from "@/server/stripe";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await db.user.findUnique({
    where: { id: session?.user.id },
    include: { storage: true },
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
    return NextResponse.json({ subscription, invoices: invoices.data, product, storage: user.storage, unlimited: user.unlimited });
  } catch (error: any) {
    logger.error(error);
    return NextResponse.json({ storage: { ...user.storage, size: user.storage?.size.toString() }, unlimited: user.unlimited });
  }
}
