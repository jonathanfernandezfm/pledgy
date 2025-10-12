import { CollectionForm } from "@/components/forms/collection-form";
import { Breadcrumb } from "@/components/breadcrum";
import { validateSession } from "@/lib/auth";
import { db } from "@/server/db";
import { notFound, redirect } from "next/navigation";

interface CollectionEditPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCollectionPage({ params }: CollectionEditPageProps) {
  const { id } = await params;
  const session = await validateSession();

  if (!session.user.creatorCampaignId) {
    redirect("/creator/collections");
  }

  console.log(session);
  const collection = await db.collection.findFirst({
    where: {
      id,
      campaign: {
        patreonId: session.user.creatorCampaignId,
        userId: session.user.id,
      },
    },
  });

  if (!collection) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Collections", href: "/creator/collections" },
          { label: collection.name, href: `/creator/collections/${collection.id}` },
        ]}
      />
      <CollectionForm collection={collection} />
    </div>
  );
}
