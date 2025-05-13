"use client";

import { useSession } from "next-auth/react";
import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import type Stripe from "stripe";

type BillingContextType = {
  loading: boolean;
  subscription: Stripe.Subscription | null;
  invoices: Stripe.Invoice[] | null;
  product: Stripe.Product | null;
  storage: { size: number; fileCount: number; imageCount: number } | null;
  unlimited: boolean;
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
  const [product, setProduct] = useState<Stripe.Product | null>(null);
  const [storage, setStorage] = useState<{ size: number; fileCount: number; imageCount: number } | null>(null);
  const [unlimited, setUnlimited] = useState(false);
  const [loading, setLoading] = useState(false);
  const [subscriptionsIsOpen, setSubscriptionsIsOpen] = useState(false);
  const [billingIsOpen, setBillingIsOpen] = useState(false);
  const { data: session } = useSession();

  const openSubscriptionsDialog = () => setSubscriptionsIsOpen(true);
  const closeSubscriptionsDialog = () => setSubscriptionsIsOpen(false);

  const openBillingDialog = () => setBillingIsOpen(true);
  const closeBillingDialog = () => setBillingIsOpen(false);

  useEffect(() => {
    if (loading || subscription || !session?.user) return;
    void fetchStripeData();
  }, [session]);

  async function fetchStripeData() {
    setLoading(true);
    const response = await fetch("/api/user", {
      method: "GET",
    });

    const { subscription, invoices, product, storage, unlimited }: { subscription: Stripe.Subscription; invoices: Stripe.Invoice[]; product: Stripe.Product; storage: any; unlimited: boolean } =
      await response.json();

    setSubscription(subscription);
    setInvoices(invoices);
    setStorage({
      fileCount: storage?.fileCount,
      imageCount: storage?.imageCount,
      size: storage?.size,
    });
    setProduct(product);
    setUnlimited(unlimited);
    setLoading(false);
  }

  return (
    <BillingContext.Provider
      value={{
        loading,
        subscription,
        invoices,
        product,
        storage,
        unlimited,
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
