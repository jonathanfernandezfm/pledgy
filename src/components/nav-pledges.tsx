"use client";

import { Button } from "@/components/ui/button";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useUserState } from "@/providers/user-provider";
import { type Campaign } from "@/schemas/Campaign";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

export function NavPledges() {
  const { pledges, relations } = useUserState();
  const pathname = usePathname();

  const campaigns = useMemo(() => {
    if (!relations) return;

    const all = pledges?.map((p) => {
      const pledge = (relations as any[]).find((r: any) => r.id === p.id);
      const reward = (relations as any[]).find((r: any) => r.id === pledge.relationships.reward.data.id);
      const campaign = (relations as any[]).find((r: any) => r.id === reward.relationships.campaign.data.id);
      return { pledge, reward, campaign: campaign as Campaign };
    });

    return all;
  }, [pledges, relations]);

  return (
    <div className="flex w-full items-center gap-4">
      {campaigns?.map(({ campaign }) => (
        <SidebarMenuItem
          key={campaign.id}
          className={cn("w-full", pathname.replaceAll("/", "") === campaign.attributes.name.toLocaleLowerCase().replaceAll(" ", "-") && "rounded-md bg-sidebar-accent")}
        >
          <SidebarMenuButton className="h-auto w-full" asChild>
            <Link href={`/${campaign.attributes.name.toLocaleLowerCase().replaceAll(" ", "-")}?campaign=${campaign.id}`}>
              <div className="flex items-center gap-4">
                <Image src={campaign.attributes.avatar_photo_image_urls.thumbnail} alt="Campaign image" width={50} height={50} />
                <div>
                  <p className="text-sm font-medium">{campaign.attributes.name}</p>
                  <p className="break-words text-xs text-muted-foreground">{campaign.attributes.creation_name}</p>
                </div>
              </div>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}

      {!campaigns && (
        <div>
          <p className="mx-auto mt-10 px-10 text-center text-sm text-muted-foreground">You do not have access to any campaign</p>
          <p className="mx-auto mt-10 px-10 text-center text-sm text-muted-foreground">
            Make sure you are connected with your correct <strong>Patreon account</strong>
          </p>
          <p className="mx-auto mt-10 px-10 text-center text-sm text-muted-foreground">
            If you are just a Creator
            <Button asChild className="mt-4">
              <Link href="/creator/items" className="">
                Go to Creator
              </Link>
            </Button>
          </p>
        </div>
      )}
    </div>
  );
}
