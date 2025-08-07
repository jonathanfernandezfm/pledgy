"use client";

import { BadgeCheck, Bell, ChevronsUpDown, CreditCard, Crown, Infinity, Info, Loader2, LogOut, Sparkles, SquareArrowOutUpRight, SquareUserRound, UserRound } from "lucide-react";

import { ModeToggle } from "@/components/theme-button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn, formatFileSize, getMaxStorageSize } from "@/lib/utils";
import { useBilling } from "@/providers/billing-provider";
import { usePatreon } from "@/providers/user-provider";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

export function NavUser({ onLogout }: { onLogout: () => void }) {
  const { isMobile } = useSidebar();
  const {
    loading,
    subscription,
    product,
    storage,
    unlimited,
    subscriptionsDialog: { openDialog: openSubscriptionsDialog },
    billingDialog: { openDialog: openBillingDialog },
  } = useBilling();
  const pathname = usePathname();
  const { user, creator } = usePatreon();
  const { data: session } = useSession();

  const isCreator = useMemo(() => {
    return pathname.includes("/creator");
  }, [pathname]);

  console.log(session);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
              <Avatar className="h-8 w-8 rounded-lg">
                <AvatarImage src={isCreator ? creator.avatarCreator : user.avatar} alt={user.name} />
                <AvatarFallback className="rounded-lg">{user.name?.slice(0, 2)}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">{user.name}</span>
                <span className="truncate text-xs text-muted-foreground">{user.email}</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg" side={isMobile ? "bottom" : "right"} align="end" sideOffset={4}>
            <DropdownMenuLabel className="p-0 font-normal">
              <Link className="flex items-center justify-between rounded-sm hover:bg-accent" href={user.url!} target="_blank">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarImage src={isCreator ? creator.avatarCreator : user.avatar} alt={user.name} />
                    <AvatarFallback className="rounded-lg">{user.name?.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="flex items-center gap-2 truncate font-semibold">
                      {user.name} <span>{(subscription?.status === "active" || unlimited) && <Crown size={12} className="text-amber-500" />}</span>
                    </span>
                    <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="hover:bg-transparent">
                  <SquareArrowOutUpRight />
                </Button>
              </Link>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />

            {!loading && (
              <>
                <div className={cn("px-2 py-2", unlimited && "px-2 py-1.5")}>
                  <div className={cn("flex items-center justify-between text-xs", !unlimited && "mb-1")}>
                    <span className={cn("font-medium text-muted-foreground", unlimited && "text-left text-sm text-popover-foreground")}>Storage</span>
                    <span>
                      {formatFileSize(BigInt(storage?.size ?? 0))} /{" "}
                      <span className={cn((subscription?.status === "active" || unlimited) && "text-amber-500")}>
                        {unlimited ? <Infinity className="inline" size={14} /> : formatFileSize(BigInt(getMaxStorageSize(product?.name)))}
                      </span>
                    </span>
                  </div>
                  {!unlimited && (
                    <Progress
                      value={Math.min((storage?.size ?? 0) / getMaxStorageSize(product?.name), 100)}
                      className={
                        (storage?.size ?? 0) / getMaxStorageSize(product?.name) > 0.9
                          ? "bg-red-200 [&>div]:bg-red-500"
                          : (storage?.size ?? 0) / getMaxStorageSize(product?.name) > 0.8
                            ? "bg-orange-200 [&>div]:bg-orange-500"
                            : undefined
                      }
                    />
                  )}
                </div>
                <DropdownMenuSeparator />
              </>
            )}

            <DropdownMenuGroup className="relative">
              <DropdownMenuItem asChild className="cursor-pointer" disabled={!session?.user.creatorCampaignId}>
                <Link href={isCreator ? "/home" : "/creator/items"}>
                  {isCreator ? <UserRound /> : <SquareUserRound />}
                  {isCreator ? "User Mode" : <>Creator Mode</>}
                </Link>
              </DropdownMenuItem>
              {!session?.user.creatorCampaignId && (
                <Tooltip>
                  <TooltipTrigger asChild className="absolute left-[128px] top-[calc(50%+1px)] -translate-y-1/2 text-muted-foreground">
                    <Info className="w-[16px]" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-center">
                      You are not a creator. <br />
                      Visit Patreon and activate your creator account <br /> or log in Pledgy again with a creator account.
                    </p>
                  </TooltipContent>
                </Tooltip>
              )}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {loading && (
                <DropdownMenuItem className="pointer-events-none">
                  <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                  Loading
                </DropdownMenuItem>
              )}
              {!loading && session?.user.creatorCampaignId && (
                <>
                  {subscription?.status === "active" || unlimited ? (
                    <DropdownMenuItem className="pointer-events-none text-amber-500">
                      <Crown />
                      Subscription: {unlimited ? "Unlimited" : product?.name}
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem
                      onClick={() => {
                        if (subscription?.status === "active" || unlimited) return;
                        openSubscriptionsDialog();
                      }}
                      className="cursor-pointer"
                      disabled
                    >
                      <Sparkles />
                      Upgrade to Pro
                    </DropdownMenuItem>
                  )}
                </>
              )}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem disabled>
                <BadgeCheck />
                Account
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer" onClick={openBillingDialog} disabled={subscription?.status !== "active"}>
                <CreditCard />
                Billing
              </DropdownMenuItem>
              <DropdownMenuItem disabled>
                <Bell />
                Notifications
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={(e) => {
                e.preventDefault();
              }}
              className="cursor-pointer"
            >
              <ModeToggle />
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onLogout} className="cursor-pointer">
              <LogOut />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
