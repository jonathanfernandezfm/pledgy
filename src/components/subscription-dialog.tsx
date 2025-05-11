"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { env } from "@/env";
import { useBilling } from "@/providers/billing-provider";
import { type StripePlan } from "@/schemas/Stripe";
import { loadStripe } from "@stripe/stripe-js";
import { Check, Crown, File, FileLock, Infinity, X } from "lucide-react";
import { useEffect, useState } from "react";

const stripePromise = loadStripe(env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

export function SubscriptionDialog() {
  const [plans, setPlans] = useState<StripePlan[]>([]);
  const {
    subscriptionsDialog: { closeDialog, isOpen },
  } = useBilling();

  useEffect(() => {
    void fetch("/api/payments/plans")
      .then((res) => res.json())
      .then((data: StripePlan[]) => setPlans(data));
  }, []);

  const handleSubscribe = async (priceId?: string) => {
    if (!priceId) return;
    const stripe = await stripePromise;
    const { sessionId } = await fetch("/api/payments/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ priceId }),
    }).then((res) => res.json());

    const result = await stripe?.redirectToCheckout({ sessionId });

    if (result?.error) {
      console.error(result.error);
    }
  };

  const plusPlan = plans.find((plan) => plan.name === "Pledgy Plus");
  const proPlan = plans.find((plan) => plan.name === "Pledgy Pro");

  return (
    <Dialog open={isOpen} onOpenChange={closeDialog}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[1000px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Crown className="h-5 w-5 text-yellow-500" />
            Upgrade your Pledgy account
          </DialogTitle>
          <DialogDescription>Choose the right plan to unlock creator features and start delivering your content</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Plans Comparison */}
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="border-2">
              <CardHeader>
                <CardTitle>Free</CardTitle>
                <CardDescription>Basic access for patrons</CardDescription>
                <div className="mt-1 text-3xl font-bold">$0</div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 text-green-500" />
                    <span>Access to your pledges content</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 text-green-500" />
                    <span>Creator mode</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 text-green-500" />
                    <span>
                      Pledge views <span className="text-muted-foreground">(Creator)</span>
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <X className="mt-0.5 h-4 w-4 text-red-500" />
                    <span>
                      Analytics <span className="text-muted-foreground">(Creator)</span>
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <X className="mt-0.5 h-4 w-4 text-red-500" />
                    <span>Royalty rewards</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <X className="mt-0.5 h-4 w-4 text-red-500" />
                    <span>
                      Messages <span className="text-muted-foreground">(Coming soon)</span>
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <X className="mt-0.5 h-4 w-4 text-red-500" />
                    <span>
                      Item versioning <span className="text-muted-foreground">(Coming soon)</span>
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FileLock className="mt-0.5 h-4 w-4" />
                    <span>20 items limited</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FileLock className="mt-0.5 h-4 w-4" />
                    <span>10 MB image upload size</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FileLock className="mt-0.5 h-4 w-4" />
                    <span>1 GB file upload size</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FileLock className="mt-0.5 h-4 w-4" />
                    <span>50 GB storage</span>
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">
                  Current Plan
                </Button>
              </CardFooter>
            </Card>
            {plusPlan && (
              <Card className="border-2 border-primary">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{plusPlan.name}</CardTitle>
                    <div className="rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">Most Popular</div>
                  </div>
                  <CardDescription>For medium size creators</CardDescription>
                  <div className="mt-1">
                    {plusPlan.price && <span className="text-3xl font-bold">${plusPlan.price / 100}</span>}
                    <span className="text-sm text-muted-foreground">/month</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 text-green-500" />
                      <span>Access to your pledges content</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 text-green-500" />
                      <span>Creator mode</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 text-green-500" />
                      <span>
                        Pledge views <span className="text-muted-foreground">(Creator)</span>
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 text-green-500" />
                      <span>
                        Analytics <span className="text-muted-foreground">(Creator)</span>
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 text-green-500" />
                      <span>Royalty rewards</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <X className="mt-0.5 h-4 w-4 text-red-500" />
                      <span>
                        Messages <span className="text-muted-foreground">(Coming soon)</span>
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <X className="mt-0.5 h-4 w-4 text-red-500" />
                      <span>
                        Item versioning <span className="text-muted-foreground">(Coming soon)</span>
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <FileLock className="mt-0.5 h-4 w-4" />
                      <span>60 items limited</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <FileLock className="mt-0.5 h-4 w-4" />
                      <span>20 MB image upload size</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <FileLock className="mt-0.5 h-4 w-4" />
                      <span>3 GB file upload size</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <FileLock className="mt-0.5 h-4 w-4" />
                      <span>250 GB storage</span>
                    </li>
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button className="w-full" onClick={() => handleSubscribe(plusPlan.price_id)}>
                    Upgrade to Plus
                  </Button>
                </CardFooter>
              </Card>
            )}
            {proPlan && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{proPlan.name}</CardTitle>
                  </div>
                  <CardDescription>For big creators</CardDescription>
                  <div className="mt-1">
                    {proPlan.price && <span className="text-3xl font-bold">${proPlan.price / 100}</span>}
                    <span className="text-sm text-muted-foreground">/month</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 text-green-500" />
                      <span>Access to your pledges content</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 text-green-500" />
                      <span>Creator mode</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 text-green-500" />
                      <span>
                        Pledge views <span className="text-muted-foreground">(Creator)</span>
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 text-green-500" />
                      <span>
                        Analytics <span className="text-muted-foreground">(Creator)</span>
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 text-green-500" />
                      <span>Royalty rewards</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 text-green-500" />
                      <span>
                        Messages <span className="text-muted-foreground">(Coming soon)</span>
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 text-green-500" />
                      <span>
                        Item versioning <span className="text-muted-foreground">(Coming soon)</span>
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Infinity className="mt-0.5 h-4 w-4" />
                      <span>Unlimited items</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Infinity className="mt-0.5 h-4 w-4" />
                      <span>Unlimited image size</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <File className="mt-0.5 h-4 w-4 text-green-500" />
                      <span>5 GB file upload size</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <File className="mt-0.5 h-4 w-4 text-green-500" />
                      <span>5 TB storage</span>
                    </li>
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button className="w-full" onClick={() => handleSubscribe(proPlan.price_id)}>
                    Upgrade to Pro
                  </Button>
                </CardFooter>
              </Card>
            )}
          </div>

          {/* Testimonial */}
          {/* <div className="rounded-lg border bg-muted/10 p-4">
            <p className="text-sm italic">"Upgrading to Pro was the best decision for my content. I've been able to grow my audience and create a sustainable income stream."</p>
            <p className="mt-2 text-sm font-medium">— Sarah K., Pledgy Creator</p>
          </div> */}

          {/* FAQs Section */}
          <div className="text-sm">
            <h3 className="mb-2 font-medium text-foreground">Subscription FAQs</h3>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium">Can I cancel my subscription anytime?</h4>
                <p className="text-muted-foreground">Yes, you can cancel your subscription at any time. Your benefits will continue until the end of your current billing period.</p>
              </div>
              <div>
                <h4 className="font-medium">How do payments work?</h4>
                <p className="text-muted-foreground">
                  We use Stripe for secure payment processing. When you upgrade, you&apos;ll be redirected to Stripe&apos;s checkout page to complete your payment.
                </p>
              </div>
            </div>
          </div>

          <Button onClick={() => handleSubscribe(plans.at(0)?.price_id)} className="w-full py-6 text-base">
            Upgrade Now with Stripe
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            By upgrading, you agree to our Terms of Service and Privacy Policy. Your subscription will automatically renew each month until canceled.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
