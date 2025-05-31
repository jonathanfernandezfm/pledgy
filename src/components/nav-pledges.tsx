"use client";

import { Button } from "@/components/ui/button";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { usePatreon } from "@/providers/user-provider";
import { Gem } from "lucide-react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavPledges({ onNavigate }: { onNavigate?: () => void }) {
  const { extraCampaignsAllowed, memberships } = usePatreon();
  const { data: session } = useSession();
  const pathname = usePathname();

  console.log("members", memberships);

  return (
    <div className="flex w-full flex-col items-center gap-2">
      {memberships
        ?.filter((m) => !extraCampaignsAllowed?.find((c) => c.name === m.campaign.name))
        ?.map((m) => (
          <SidebarMenuItem key={m.campaign.id} className={cn("w-full", pathname.replaceAll("/", "") === m.campaign.name?.toLocaleLowerCase().replaceAll(" ", "-") && "rounded-md bg-sidebar-accent")}>
            <SidebarMenuButton className="h-auto w-full group-data-[collapsible=icon]:p-0" asChild>
              <Link href={`/${m.campaign.name?.toLocaleLowerCase().replaceAll(" ", "-")}`} onClick={onNavigate}>
                <div className="flex w-full items-center gap-4">
                  <Image src={m.campaign.image!} alt="Campaign image" width={50} height={50} className="group-data-[collapsible=icon]:w-fit" />
                  <div>
                    <p className="text-sm font-medium">{m.campaign.name}</p>
                    <p className="break-words text-xs text-muted-foreground">{m.campaign.description}</p>
                  </div>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}

      {extraCampaignsAllowed?.map((c) => (
        <SidebarMenuItem key={c.id} className={cn("w-full", pathname.replaceAll("/", "") === c.name.toLocaleLowerCase().replaceAll(" ", "-") && "rounded-md bg-sidebar-accent")}>
          <SidebarMenuButton className="h-auto w-full group-data-[collapsible=icon]:p-0" asChild>
            <Link href={`/${c.name.toLocaleLowerCase().replaceAll(" ", "-")}`} onClick={onNavigate}>
              <div className="flex w-full items-center gap-4">
                <Image src={c.image} alt="Campaign image" width={50} height={50} className="group-data-[collapsible=icon]:w-fit" />
                <div>
                  <p className="text-sm font-medium">{c.name}</p>
                  <p className="flex items-center gap-2 break-words text-xs text-muted-foreground">
                    <Gem size={10} />
                    Special access
                  </p>
                </div>
              </div>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}

      {!memberships?.length && !extraCampaignsAllowed?.length && (
        <div>
          <p className="mx-auto mt-10 px-10 text-center text-sm text-muted-foreground">You do not have access to any campaign</p>
          <p className="mx-auto mt-10 px-10 text-center text-sm text-muted-foreground">
            Make sure you are connected with your correct <strong>Patreon account</strong>
          </p>
          {session?.user.creatorCampaignId && (
            <div className="flex flex-col items-center">
              <p className="mx-auto mt-10 px-10 text-center text-sm text-muted-foreground">If you are just a Creator</p>
              <Button asChild className="mt-4">
                <Link href="/creator/items" className="">
                  Go to Creator
                </Link>
              </Button>
            </div>
          )}
          {!session?.user.creatorCampaignId && <p className="mx-auto mt-10 px-10 text-center text-sm text-muted-foreground">Visit Patreon to subscribe to a campaign</p>}
        </div>
      )}
    </div>
  );
}
