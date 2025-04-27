"use client";

import { NavMain } from "@/components/nav-main";
import { NavPledges } from "@/components/nav-pledges";
import { SidebarGroup, SidebarMenu } from "@/components/ui/sidebar";
import { navItems } from "@/data/nav";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

export function SidebarMenuContent() {
  const pathname = usePathname();

  const isCreator = useMemo(() => {
    return pathname.includes("/creator");
  }, [pathname]);

  if (isCreator) return <NavMain items={navItems.navMain} />;
  if (!isCreator)
    return (
      <SidebarGroup>
        <SidebarMenu>
          <NavPledges />
        </SidebarMenu>
      </SidebarGroup>
    );
}
