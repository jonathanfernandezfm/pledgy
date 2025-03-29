"use client";

import { type LucideIcon } from "lucide-react";

import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub } from "@/components/ui/sidebar";
import Link from "next/link";

export function NavMain({
  items,
}: {
  items: {
    title?: string;
    items: {
      title: string;
      url: string;
      icon: LucideIcon;
    }[];
  }[];
}) {
  return (
    <>
      {items.map((item, index) => {
        const MenuItem = item.title ? SidebarMenuSub : SidebarMenu;

        return (
          <SidebarGroup key={`${item.title}${index}`}>
            {item.title && <SidebarGroupLabel>{item.title}</SidebarGroupLabel>}
            <MenuItem>
              {item.items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </MenuItem>
          </SidebarGroup>
        );
      })}
    </>
    // <SidebarGroup>
    //   <SidebarGroupLabel>Platform</SidebarGroupLabel>
    //   <SidebarMenu>
    //     {items.map((item) => (
    //       <SidebarMenuItem key={item.title}>
    //         <SidebarMenuButton asChild tooltip={item.title}>
    //           <Link href={item.url}>
    //             <item.icon />
    //             <span>{item.title}</span>
    //           </Link>
    //         </SidebarMenuButton>
    //       </SidebarMenuItem>
    //     ))}
    //   </SidebarMenu>
    // </SidebarGroup>
  );
}
