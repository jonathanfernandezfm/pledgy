import { Breadcrumb } from "@/components/breadcrum";
import { ComingSoon } from "@/components/coming-soon";
import Subscriptions from "@/components/subscriptions";

export default async function PledgeId() {
  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Network", href: "/network" },
        ]}
      />
      <div className="mt-6">
        <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>

        <ComingSoon title="Dashboard Coming Soon" description="We're building powerful tools to enhance your and, most importantly, your subscribers experience using Patreon." />
        <Subscriptions />
      </div>
    </div>
  );
}
