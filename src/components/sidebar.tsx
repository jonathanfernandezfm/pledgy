import { NavUser } from "@/components/nav-user";
import { SidebarMenuContent } from "@/components/sidebar-content";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail } from "@/components/ui/sidebar";
import { signOut } from "@/server/auth";
import { Command } from "lucide-react";
import { AuthError } from "next-auth";
import Link from "next/link";

export function SidebarMain() {
  const handleSignOut = async () => {
    "use server";
    try {
      await signOut();
    } catch (error) {
      if (error instanceof AuthError) {
        // return redirect(`${SIGNIN_ERROR_URL}?error=${error.type}`);
        console.log(error);
      }

      throw error;
    }
  };

  return (
    <Sidebar className="">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/home">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Command className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Patreon Delivery</span>
                  <span className="truncate text-xs">Library</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarMenuContent />
      </SidebarContent>

      <SidebarFooter>
        <NavUser onLogout={handleSignOut} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
