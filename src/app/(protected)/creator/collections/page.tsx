import { Breadcrumb } from "@/components/breadcrum";
import { CreatorCollectionsList } from "@/components/tables/creator-collections-list";
import { Button } from "@/components/ui/button";
import { validateSession } from "@/lib/auth";
import { db } from "@/server/db";
import { Plus } from "lucide-react";
import Link from "next/link";

export default async function CollectionsPage() {
  const session = await validateSession();

  if (!session.user.creatorCampaignId) {
    return (
      <div>
        <div className="mb-6 flex items-center justify-between">
          <Breadcrumb items={[{ label: "Collections", href: "/creator/collections" }]} />
        </div>
        <h1 className="mb-2 text-2xl font-semibold">Collections</h1>
        <p className="text-sm text-muted-foreground">You need to connect a campaign before you can create collections.</p>
      </div>
    );
  }

  const collections = await db.collection.findMany({
    where: {
      campaign: {
        patreonId: session.user.creatorCampaignId,
        userId: session.user.id,
      },
    },
    include: {
      _count: {
        select: { items: true },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <Breadcrumb items={[{ label: "Collections", href: "/creator/collections" }]} />
        <Button asChild size="sm">
          <Link href="/creator/collections/create">
            <Plus className="mr-2 h-4 w-4" /> Create Collection
          </Link>
        </Button>
      </div>
      <h1 className="mb-2 text-2xl font-bold">Collections</h1>
      <p className="mb-6 text-sm text-muted-foreground">Group items into curated bundles for quick discovery.</p>
      <CreatorCollectionsList collections={collections} />
    </div>
  );
}
