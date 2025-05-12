import { env } from "@/env";
import Stripe from "stripe";

const createStripeClient = () => new Stripe(env.STRIPE_SECRET_KEY);

const globalForStripe = globalThis as unknown as {
  stripe: ReturnType<typeof createStripeClient> | undefined;
};

export const stripe = globalForStripe.stripe ?? createStripeClient();

if (env.NODE_ENV !== "production") globalForStripe.stripe = stripe;
