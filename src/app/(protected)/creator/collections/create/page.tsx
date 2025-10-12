import { CollectionForm } from "@/components/forms/collection-form";
import { Breadcrumb } from "@/components/breadcrum";
import { validateSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function CreateCollectionPage() {
  const session = await validateSession();

  if (!session.user.creatorCampaignId) {
    redirect("/creator/collections");
  }

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Collections", href: "/creator/collections" },
          { label: "Create", href: "/creator/collections/create" },
        ]}
      />
      <CollectionForm />
    </div>
  );
}
