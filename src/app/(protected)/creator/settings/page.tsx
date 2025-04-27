import { Breadcrumb } from "@/components/breadcrum";
import { ComingSoon } from "@/components/coming-soon";

export default async function Settings() {
  return (
    <div>
      <Breadcrumb items={[{ label: "Settings", href: "/settings" }]} />
      <div className="mt-6">
        <h1 className="mb-6 text-2xl font-bold">Settings</h1>
        <ComingSoon title="Settings Coming Soon" description="Your platform, your rules" />
      </div>
    </div>
  );
}
