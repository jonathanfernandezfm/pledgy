import { auth } from "@/server/auth";
import "@/styles/globals.css";
import { redirect } from "next/navigation";

export default async function CreatorLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();

  if (!session?.user.creatorCampaignId) {
    redirect("/home");
  }

  return <section className="">{children}</section>;
}
