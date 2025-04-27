"use client";

import { LifeBuoy, Send, type LucideIcon } from "lucide-react";

import { FeedbackForm } from "@/components/feedback-form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type NavMainSubItem = {
  title: string;
  url: string;
  icon: LucideIcon;
};

type NavMainItem = {
  className?: string;
  title?: string;
  items?: NavMainSubItem[];
};

interface NavMainProps {
  items: NavMainItem[];
}

export function NavMain({ items }: NavMainProps) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (url: string): boolean => {
    if (url === pathname) return true;
    if (url === "/creator") return pathname.includes(url);
    return pathname.includes(url);
  };

  return (
    <>
      {items.map((item, index) => (
        <SidebarGroup key={`${item.title}${index}`} className={item.className}>
          {item.title && <SidebarGroupLabel>{item.title}</SidebarGroupLabel>}
          <SidebarMenu>
            {item.items?.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild tooltip={item.title} isActive={isActive(item.url)}>
                  <Link href={item.url}>
                    <item.icon />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      ))}
      <SidebarGroup className={"mt-auto"}>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className={cn("flex w-full items-center rounded-md px-3 py-2 text-left text-sm")}>
              <LifeBuoy className="mr-3 h-4 w-4" />
              Support
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Popover open={feedbackOpen} onOpenChange={setFeedbackOpen}>
              <PopoverTrigger asChild>
                <SidebarMenuButton className={cn("flex w-full items-center rounded-md px-3 py-2 text-left text-sm", feedbackOpen ? "bg-white/10" : "text-gray-300 hover:bg-white/5")}>
                  <Send className="mr-3 h-4 w-4" />
                  Feedback
                </SidebarMenuButton>
              </PopoverTrigger>
              <PopoverContent side="right" align="start" alignOffset={-40} className="top-10 w-[500px]">
                <div className="space-y-2">
                  <h3 className="text-lg font-medium">Send Feedback</h3>
                  <p className="text-sm text-muted-foreground">We&apos;d love to hear your thoughts on how we can improve.</p>
                  <FeedbackForm onClose={() => setFeedbackOpen(false)} />
                </div>
              </PopoverContent>
            </Popover>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </>
  );
}
