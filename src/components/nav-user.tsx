"use client";

import { BadgeCheck, Bell, ChevronsUpDown, CreditCard, Crown, LogOut, Sparkles, SquareArrowOutUpRight, SquareUserRound, UserRound } from "lucide-react";

import { ModeToggle } from "@/components/theme-button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import { useBilling } from "@/providers/billing-provider";
import { usePatreon } from "@/providers/user-provider";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

export function NavUser({ onLogout }: { onLogout: () => void }) {
  const { isMobile } = useSidebar();
  const {
    subscription,
    subscriptionsDialog: { openDialog: openSubscriptionsDialog },
    billingDialog: { openDialog: openBillingDialog },
  } = useBilling();
  const pathname = usePathname();
  const { user, creator } = usePatreon();
  const { data: session } = useSession();

  const isCreator = useMemo(() => {
    return pathname.includes("/creator");
  }, [pathname]);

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
                      {user.name} <span>{subscription?.status === "active" && <Crown size={12} className="text-amber-500" />}</span>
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
            <DropdownMenuGroup>
              <DropdownMenuItem asChild className="cursor-pointer" disabled={!session?.user.creatorCampaignId}>
                <Link href={isCreator ? "/home" : "/creator/items"}>
                  {isCreator ? <UserRound /> : <SquareUserRound />}
                  {isCreator ? "User Mode" : "Creator Mode"}
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {subscription?.status === "active" ? (
                <DropdownMenuItem className="pointer-events-none text-amber-500">
                  <Crown />
                  Subscription: Pro
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  onClick={() => {
                    if (subscription?.status === "active") return;
                    openSubscriptionsDialog();
                  }}
                >
                  <Sparkles />
                  Upgrade to Pro
                </DropdownMenuItem>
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
