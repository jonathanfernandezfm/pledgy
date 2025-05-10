import { env } from "@/env";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { type NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(env.STRIPE_SECRET_KEY);

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user?.stripeCustomerId) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const sessionStripe = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${request.headers.get("origin")}/home`,
    });

    return NextResponse.json({ url: sessionStripe.url });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Error creating portal session" }, { status: 500 });
  }
}
