"use client";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle, Crown, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import { redirect, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type Stripe from "stripe";

export default function SubscriptionSuccessPage() {
  const [status, setStatus] = useState("loading");
  const [product, setProduct] = useState<Stripe.Product | null>(null);
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (sessionId) {
      void fetchSessionStatus();
    }
  }, [sessionId]);

  async function fetchSessionStatus() {
    const response = await fetch("/api/payments/session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sessionId }),
    });

    const { session, product, error }: { session: Stripe.Checkout.Session; product: Stripe.Product; error: any } = await response.json();

    if (error) {
      setStatus("failed");
      console.error(error);
      return;
    }

    if (!session) {
      setStatus("failed");
      return;
    }

    console.log(session);

    setStatus(session.status!);
    setProduct(product);
  }

  useEffect(() => {
    if (status !== "complete") return;
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval: NodeJS.Timeout = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      void confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: randomInRange(0, 0.2) },
      });
      void confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: randomInRange(0, 0.2) },
      });
    }, 250);

    return () => clearInterval(interval);
  }, [status]);

  if (!sessionId) return redirect("/home");

  if (status === "loading") {
    return <div>Loading...</div>;
  }

  if (status === "failed") {
    return <div>Failed to process subscription. Please try again.</div>;
  }

  return (
    <div className="mt-[200px] flex flex-col items-center justify-center bg-gradient-to-b from-background to-background/80">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-8 text-center">
        <div className="mb-6 inline-flex h-20 w-20 items-center justify-center rounded-full bg-green-500/10">
          <CheckCircle className="h-10 w-10 text-green-500" />
        </div>
        <h1 className="mb-2 text-4xl font-bold">Welcome to {product?.name}!</h1>
        <p className="mx-auto max-w-md text-lg text-muted-foreground">
          Your subscription has been successfully activated. You now have access to all {product?.name.includes("Pro") ? "Pro" : "Plus"} features!
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.2 }} className="mb-8 w-full max-w-3xl">
        <Card className="border-2 border-violet-500/30 bg-gradient-to-br from-violet-500/5 to-purple-500/10">
          <CardContent className="p-6">
            <div className="flex flex-col gap-6 md:flex-row">
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-purple-500" />
                  <h2 className="text-xl font-semibold">{product?.name.includes("Pro") ? "Pro" : "Plus"} Creator Benefits</h2>
                </div>
                {product?.name.includes("Pro") ? (
                  <ul className="space-y-3">
                    <li className="flex items-start gap-2">
                      <Sparkles className="mt-0.5 h-5 w-5 flex-shrink-0 text-purple-500" />
                      <span>Create and publish unlimited content</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Sparkles className="mt-0.5 h-5 w-5 flex-shrink-0 text-purple-500" />
                      <span>No image size limits</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Sparkles className="mt-0.5 h-5 w-5 flex-shrink-0 text-purple-500" />
                      <span>Access detailed analytics, loyalty rewards, messages and more</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Sparkles className="mt-0.5 h-5 w-5 flex-shrink-0 text-purple-500" />
                      <span>Huge storage</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Sparkles className="mt-0.5 h-5 w-5 flex-shrink-0 text-purple-500" />
                      <span>Priority support and early access to upcoming features</span>
                    </li>
                  </ul>
                ) : (
                  <ul className="space-y-3">
                    <li className="flex items-start gap-2">
                      <Sparkles className="mt-0.5 h-5 w-5 flex-shrink-0 text-purple-500" />
                      <span>Create and publish more content</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Sparkles className="mt-0.5 h-5 w-5 flex-shrink-0 text-purple-500" />
                      <span>Access detailed analytics and loyalty rewards</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Sparkles className="mt-0.5 h-5 w-5 flex-shrink-0 text-purple-500" />
                      <span>Increased storage and file upload limits</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Sparkles className="mt-0.5 h-5 w-5 flex-shrink-0 text-purple-500" />
                      <span>Priority support and access to new features included in the plan</span>
                    </li>
                  </ul>
                )}
              </div>

              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-500" />
                  <h2 className="text-xl font-semibold">What&apos;s Next?</h2>
                </div>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-500" />
                    <span>Set up your creator profile and customize your page</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-500" />
                    <span>Create your first exclusive content for subscribers</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-500" />
                    <span>Set up subscription tiers and pricing</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-500" />
                    <span>Share your page with your audience</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }} className="flex w-full max-w-md flex-col gap-4 sm:flex-row">
        <Button variant="outline" size="lg" className="flex-1 py-6" asChild>
          <Link href="/home">
            <Users className="mr-2 h-5 w-5" />
            Home
          </Link>
        </Button>
        <Button variant="default" size="lg" className={cn("flex-1 bg-gradient-to-r from-violet-500 to-blue-500 py-6 text-black hover:from-violet-600 hover:to-blue-600")} asChild>
          <Link href="/creator/items">
            Go to Creator Mode
            <ArrowRight />
          </Link>
        </Button>
      </motion.div>
    </div>
  );
}
