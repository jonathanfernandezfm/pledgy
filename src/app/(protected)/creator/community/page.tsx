import { Breadcrumb } from "@/components/breadcrum";
import { ComingSoon } from "@/components/coming-soon";

export default async function CommunityPage() {
  return (
    <div>
      <Breadcrumb items={[{ label: "Community", href: "/community" }]} />
      <div className="mt-6">
        <h1 className="mb-6 text-2xl font-bold">Community</h1>
        <ComingSoon title="Community Coming Soon" description="Connect with your subscribers like ever before" />
      </div>
    </div>
  );
}
