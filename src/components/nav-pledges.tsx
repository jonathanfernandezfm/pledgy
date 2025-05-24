"use client";

import { Button } from "@/components/ui/button";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { usePatreon } from "@/providers/user-provider";
import { type Campaign } from "@/schemas/Campaign";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { redirect, usePathname } from "next/navigation";
import { useMemo } from "react";

export function NavPledges({ onNavigate }: { onNavigate?: () => void }) {
  const { user, creator, extraCampaignsAllowed } = usePatreon();
  const { data: session } = useSession();
  const pathname = usePathname();

  const campaigns = useMemo(() => {
    if (!user.relations) return;

    const all = creator.pledges?.map((p) => {
      const pledge = (user.relations as any[]).find((r: any) => r.id === p.id);
      const reward = (user.relations as any[]).find((r: any) => r.id === pledge.relationships.reward.data.id);
      const campaign = (user.relations as any[]).find((r: any) => r.id === reward.relationships.campaign.data.id);
      return { pledge, reward, campaign: campaign as Campaign };
    });

    return all;
  }, [creator.pledges, user.relations]);

  if (pathname === "/home" && campaigns?.length && campaigns[0]) {
    redirect(`/${campaigns[0].campaign.attributes.name.toLocaleLowerCase().replaceAll(" ", "-")}`);
  }

  return (
    <div className="flex w-full flex-col items-center gap-2">
      {campaigns?.map(({ campaign }) => (
        <SidebarMenuItem
          key={campaign.id}
          className={cn("w-full", pathname.replaceAll("/", "") === campaign.attributes.name.toLocaleLowerCase().replaceAll(" ", "-") && "rounded-md bg-sidebar-accent")}
        >
          <SidebarMenuButton className="h-auto w-full group-data-[collapsible=icon]:p-0" asChild>
            <Link href={`/${campaign.attributes.name.toLocaleLowerCase().replaceAll(" ", "-")}`} onClick={onNavigate}>
              <div className="flex w-full items-center gap-4">
                <Image src={campaign.attributes.avatar_photo_image_urls.thumbnail} alt="Campaign image" width={50} height={50} className="group-data-[collapsible=icon]:w-fit" />
                <div>
                  <p className="text-sm font-medium">{campaign.attributes.name}</p>
                  <p className="break-words text-xs text-muted-foreground">{campaign.attributes.creation_name}</p>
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
                  <p className="break-words text-xs text-muted-foreground">{c.creation_name}</p>
                </div>
              </div>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}

      {!campaigns?.length && !extraCampaignsAllowed?.length && (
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
