"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";

interface ManageSubscriptionProps {
  label: string;
  variant?: "default" | "outline" | "destructive" | "secondary" | "ghost" | "link";
  className?: string;
}

export default function ManageSubscription({ label, variant, className }: ManageSubscriptionProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleManageSubscription = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/payments/portal", {
        method: "POST",
      });

      const { url } = await response.json();
      window.location.href = url;
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button variant={variant} className={className} onClick={handleManageSubscription}>
      {isLoading ? "Loading..." : label}
    </Button>
  );
}
