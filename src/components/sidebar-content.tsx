"use client";

import { NavPledges } from "@/components/nav-pledges";
import { SettingsCreator } from "@/components/settings-creator";
import { SidebarGroup, SidebarMenu } from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

export function SidebarMenuContent() {
  const pathname = usePathname();

  const isCreator = useMemo(() => {
    return pathname.includes("/creator");
  }, [pathname]);

  if (isCreator) return <SettingsCreator />;
  if (!isCreator)
    return (
      <SidebarGroup>
        <SidebarMenu>
          <NavPledges />
        </SidebarMenu>
      </SidebarGroup>
    );
}
