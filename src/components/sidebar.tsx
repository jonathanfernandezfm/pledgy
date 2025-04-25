import { NavUser } from "@/components/nav-user";
import { SidebarMenuContent } from "@/components/sidebar-content";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from "@/components/ui/sidebar";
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
    <Sidebar className="">
      <SidebarHeader>
        <div className="flex items-center justify-center p-4">
          <Link href="/home" className="flex items-center">
            <Image src={LogoDark} alt="Logo" width={180} height={40} className="h-10 w-auto" />
          </Link>
        </div>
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
