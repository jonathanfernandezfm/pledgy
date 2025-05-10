"use client";

import { AlertCircle, CheckCircle2, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import ManageSubscription from "@/components/manage-subscription";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useBilling } from "@/providers/billing-provider";
import { differenceInDays, format } from "date-fns";

export function BillingDialog() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("subscription");
  const {
    subscription,
    invoices,
    billingDialog: { isOpen, closeDialog },
  } = useBilling();

  const handleCancelSubscription = () => {
    console.log("Cancelling subscription...");
    closeDialog();
    router.push("/subscription/cancel");
  };

  const lastItem = useMemo(() => {
    if (!invoices || !subscription) return null;
    return subscription.items.data.at(0);
  }, [invoices, subscription]);

  const progressValue = useMemo(() => {
    return 100 - (differenceInDays(new Date(lastItem?.current_period_end ?? 0 * 1000), new Date(lastItem?.current_period_start ?? 0 * 1000)) / 31) * 100;
  }, [lastItem]);

  if (!subscription || !invoices) return;

  console.log(progressValue);
  return (
    <Dialog open={isOpen} onOpenChange={closeDialog}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle className="text-xl">Billing & Subscription</DialogTitle>
          <DialogDescription>Manage your subscription, payment methods, and billing history.</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="subscription" value={activeTab} onValueChange={setActiveTab} className="mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="subscription">Subscription</TabsTrigger>
            <TabsTrigger value="history">Payment History</TabsTrigger>
          </TabsList>

          {/* Subscription Tab */}
          <TabsContent value="subscription" className="mt-4 space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>Current Plan</CardTitle>
                    <CardDescription>Your subscription details and status</CardDescription>
                  </div>
                  <Badge className="bg-green-500 text-white">Active</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground">Plan</div>
                    <div className="font-medium">Pledgy Pro</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground">Price</div>
                    <div className="font-medium">
                      {(subscription as any).plan.amount / 100}
                      {(subscription as any).plan.currency === "usd" ? "$" : "€"}/{(subscription as any).plan.interval === "month" ? "monthly" : "yearly"}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground">Start Date</div>
                    <div className="font-medium">{format(new Date((lastItem?.current_period_start ?? 0) * 1000), "MMMM d, yyyy")}</div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground">Next Renewal</div>
                    <div className="font-medium">{format(new Date((lastItem?.current_period_end ?? 0) * 1000), "MMMM d, yyyy")}</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Current billing period</span>
                    <span className="font-medium">{differenceInDays(new Date((lastItem?.current_period_end ?? 0) * 1000), new Date((lastItem?.current_period_start ?? 0) * 1000))} days left</span>
                  </div>
                  <Progress value={progressValue} className="h-2" />
                </div>
              </CardContent>
              <CardFooter className="flex justify-end border-t pt-4">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <ManageSubscription variant="destructive" label="Cancel Subscription" />
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Your subscription will remain active until the end of your current billing period on {format(new Date((lastItem?.current_period_end ?? 0) * 1000), "MMMM d, yyyy")}. After that,
                        you&apos;ll lose access to Pro features.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
                      <AlertDialogAction onClick={handleCancelSubscription}>Yes, Cancel Subscription</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardFooter>
            </Card>

            {/* <Card>
              <CardHeader className="pb-3">
                <CardTitle>Payment Method</CardTitle>
                <CardDescription>Manage your payment methods</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-md bg-muted p-2">
                      <CreditCardIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-medium">
                        {subscription.payment_settings?.payment_method_types} •••• {subscriptionData.paymentMethod.last4}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Expires {subscriptionData.paymentMethod.expiryMonth}/{subscriptionData.paymentMethod.expiryYear}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t pt-4">
                <Button variant="outline" className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Payment Method
                </Button>
              </CardFooter>
            </Card> */}
          </TabsContent>

          {/* Payment History Tab */}
          <TabsContent value="history" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
                <CardDescription>View and download your past invoices</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoices.map((invoice, index) => (
                      <TableRow key={invoice.id}>
                        <TableCell className="font-medium">{index + 1}</TableCell>
                        <TableCell>{format(new Date((invoice.created ?? 0) * 1000), "MMMM d, yyyy")}</TableCell>
                        <TableCell>
                          {invoice.amount_paid / 100} {invoice.currency === "usd" ? "$" : "€"}
                        </TableCell>
                        <TableCell>
                          {invoice.status === "paid" ? (
                            <Badge variant="outline" className="border-green-500/20 bg-green-500/10 text-green-500">
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                              Paid
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="border-amber-500/20 bg-amber-500/10 text-amber-500">
                              <AlertCircle className="mr-1 h-3 w-3" />
                              Pending
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" asChild>
                            <a href={invoice.invoice_pdf ?? ""} download="invoice.pdf">
                              <Download className="mr-2 h-4 w-4" />
                              Download
                            </a>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
              <CardFooter className="flex justify-center border-t pt-4">
                <ManageSubscription label="View All Transactions" className="w-full" />
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>

        <DialogFooter className="flex items-center justify-between pt-4">
          <div className="text-sm text-muted-foreground">
            Need help?{" "}
            <a href="#" className="text-primary hover:underline">
              Contact support
            </a>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
