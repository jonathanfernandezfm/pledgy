import { SidebarMain } from "@/components/sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { loadUser } from "@/lib/patreon";
import { UserProvider } from "@/providers/user-provider";
import { auth } from "@/server/auth";
import "@/styles/globals.css";

import { redirect } from "next/navigation";

export default async function ProtectedLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();

  if (!session) {
    redirect("/");
  }

  if (!session.accessToken) return null;

  const userData = await loadUser(session.accessToken);

  return (
    <UserProvider data={userData}>
      <SidebarProvider>
        <SidebarMain />
        <SidebarInset className="p-6">
          <div>{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </UserProvider>
  );
}
