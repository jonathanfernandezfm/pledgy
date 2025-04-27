import { Breadcrumb } from "@/components/breadcrum";
import { ComingSoon } from "@/components/coming-soon";

export default async function Notifications() {
  return (
    <div>
      <Breadcrumb items={[{ label: "Notifications", href: "/notifications" }]} />
      <div className="mt-6">
        <h1 className="mb-6 text-2xl font-bold">Notifications</h1>
        <ComingSoon title="Notifications Coming Soon" description="Stay alert on what has changed" />
      </div>
    </div>
  );
}
