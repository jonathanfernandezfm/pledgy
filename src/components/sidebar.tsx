import { NavUser } from "@/components/nav-user";
import { SidebarMenuContent } from "@/components/sidebar-content";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail, SidebarTrigger } from "@/components/ui/sidebar";
import LogoIcon from "@/public/favicon.png";
import LogoDark from "@/public/logo_dark.svg";
import { signOut } from "@/server/auth";
import { AuthError } from "next-auth";
import Image from "next/image";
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
            <Image src={LogoDark} alt="Logo" width={180} height={40} className="h-10 w-auto group-data-[collapsible=icon]:hidden" />
            <Image src={LogoIcon} alt="Logo" width={30} height={30} className="hidden group-data-[collapsible=icon]:block" />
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
