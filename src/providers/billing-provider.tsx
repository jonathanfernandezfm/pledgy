"use client";

import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import type Stripe from "stripe";

type BillingContextType = {
  subscription: Stripe.Subscription | null;
  invoices: Stripe.Invoice[] | null;
  subscriptionsDialog: {
    isOpen: boolean;
    openDialog: () => void;
    closeDialog: () => void;
  };
  billingDialog: {
    isOpen: boolean;
    openDialog: () => void;
    closeDialog: () => void;
  };
};

const BillingContext = createContext<BillingContextType | undefined>(undefined);

export function BillingProvider({ children }: { children: React.ReactNode }) {
  const [subscription, setSubscription] = useState<Stripe.Subscription | null>(null);
  const [invoices, setInvoices] = useState<Stripe.Invoice[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [subscriptionsIsOpen, setSubscriptionsIsOpen] = useState(false);
  const [billingIsOpen, setBillingIsOpen] = useState(false);

  const openSubscriptionsDialog = () => setSubscriptionsIsOpen(true);
  const closeSubscriptionsDialog = () => setSubscriptionsIsOpen(false);

  const openBillingDialog = () => setBillingIsOpen(true);
  const closeBillingDialog = () => setBillingIsOpen(false);

  useEffect(() => {
    if (loading || subscription) return;
    void fetchStripeData();
  }, []);

  async function fetchStripeData() {
    setLoading(true);
    const response = await fetch("/api/user", {
      method: "GET",
    });

    const { subscription, invoices }: { subscription: Stripe.Subscription; invoices: Stripe.Invoice[] } = await response.json();

    setSubscription(subscription);
    setInvoices(invoices);
    setLoading(false);
  }

  return (
    <BillingContext.Provider
      value={{
        subscription,
        invoices,
        subscriptionsDialog: {
          isOpen: subscriptionsIsOpen,
          openDialog: openSubscriptionsDialog,
          closeDialog: closeSubscriptionsDialog,
        },
        billingDialog: {
          isOpen: billingIsOpen,
          openDialog: openBillingDialog,
          closeDialog: closeBillingDialog,
        },
      }}
    >
      {children}
    </BillingContext.Provider>
  );
}

export function useBilling() {
  const context = useContext(BillingContext);
  if (context === undefined) {
    throw new Error("useBilling must be used within a BillingProvider");
  }
  return context;
}
