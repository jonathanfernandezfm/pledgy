import { DownloadQueue } from "@/components/download-queue";
import { SidebarMain } from "@/components/sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/toaster";
import { validateSession } from "@/lib/auth";
import { loadUser } from "@/lib/patreon";
import { PatreonProvider } from "@/providers/user-provider";
import "@/styles/globals.css";

export default async function ProtectedLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await validateSession();
  const userData = await loadUser(session.accessToken);

  return (
    <PatreonProvider data={userData}>
      <SidebarProvider>
        <SidebarMain />
        <SidebarInset className="p-6">
          <div>{children}</div>
        </SidebarInset>
      </SidebarProvider>
      <Toaster />
      <DownloadQueue />
    </PatreonProvider>
  );
}
