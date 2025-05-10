import type Stripe from "stripe";

export interface StripePlan {
  id: string;
  name: string;
  description: string | null;
  price: number | null;
  interval: Stripe.Price.Recurring.Interval | undefined;
  price_id: string;
}
