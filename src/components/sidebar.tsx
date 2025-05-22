import { Logo } from "@/components/logo";
import { NavUser } from "@/components/nav-user";
import { SidebarMenuContent } from "@/components/sidebar-content";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail, SidebarTrigger } from "@/components/ui/sidebar";
import { signOut } from "@/server/auth";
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
    <Sidebar collapsible="icon">
      <SidebarTrigger className="absolute right-2 top-2" />
      <SidebarHeader>
        <div className="flex items-center justify-center p-4 group-data-[collapsible=icon]:mt-16 group-data-[collapsible=icon]:p-0">
          <Link href="/home" className="flex items-center">
            <Logo width={180} height={40} className="h-10 w-auto group-data-[collapsible=icon]:ml-14 group-data-[collapsible=icon]:h-6" />
          </Link>
        </div>
      </SidebarHeader>

      <SidebarContent className="group-data-[collapsible=icon]:mt-6">
        <SidebarMenuContent />
      </SidebarContent>

      <SidebarFooter>
        <NavUser onLogout={handleSignOut} />
      </SidebarFooter>

      <SidebarRail draggable />
    </Sidebar>
  );
}
