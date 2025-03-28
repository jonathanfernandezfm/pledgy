"use client";

import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { parsePledges } from "@/lib/patreon";
import { useUserState } from "@/providers/user-provider";
import { type File, type Item } from "@prisma/client";
import { format } from "date-fns";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

export function Library({ id, items }: { id: string; items: (Item & { files: File[] })[] }) {
  const { relations, pledges } = useUserState();
  const searchParams = useSearchParams();

  const campaignId = useMemo(() => searchParams.get("campaign"), [searchParams]);

  const campaign = useMemo(() => {
    if (!campaignId) return null;
    if (pledges) {
      const data = parsePledges(pledges, relations as any[]);

      return data[campaignId];
    }
  }, [pledges, relations]);

  if (!searchParams.get("campaign")) return null;

  console.log(campaign);
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <h1 className="text-sm font-medium">{campaign?.campaign.name}</h1>
            <p className="break-words text-xs text-muted-foreground">{campaign?.tier.name}</p>
          </div>
          <div>
            <h1 className="text-sm font-medium">Subscribed for {campaign?.pledge.monthsAsPatron} month</h1>
            {campaign?.pledge.startDate && <p className="break-words text-xs text-muted-foreground">Since {format(campaign?.pledge.startDate, "PPP")}</p>}
          </div>
        </CardHeader>
      </Card>
      {items.map((item) => (
        <Card key={item.id}>
          <CardHeader>
            <p>{item.title}</p>
            <p>
              {item.files.map((f) => (
                <p key={f.id}>{f.url}</p>
              ))}
            </p>
          </CardHeader>
          <CardContent>
            <p>{item.description}</p>
          </CardContent>
          <CardFooter>
            <p>{item.month}</p>
            <p>{item.year}</p>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
