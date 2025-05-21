"use client";

import { FeedbackForm } from "@/components/feedback-form";
import { NavMain } from "@/components/nav-main";
import { NavPledges } from "@/components/nav-pledges";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SidebarGroup, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import { navItems } from "@/data/nav";
import { cn } from "@/lib/utils";
import { Send } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

export function SidebarMenuContent() {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  // Close feedback form on route change (optional, for better UX)
  useEffect(() => {
    setFeedbackOpen(false);
  }, [pathname]);

  const isCreator = useMemo(() => {
    return pathname.includes("/creator");
  }, [pathname]);

  const handleNavigate = () => {
    if (isMobile) setOpenMobile(false);
  };

  if (isCreator) return <NavMain items={navItems.navMain} onNavigate={handleNavigate} />;
  if (!isCreator)
    return (
      <SidebarGroup className="h-full">
        <SidebarMenu>
          <NavPledges onNavigate={handleNavigate} />
        </SidebarMenu>
        <SidebarMenu className={"mt-auto"}>
          <SidebarMenuItem>
            {/* Desktop: Popover, Mobile: Floating bottom sheet */}
            {isMobile ? (
              feedbackOpen && <FeedbackForm onClose={() => setFeedbackOpen(false)} />
            ) : (
              <Popover open={feedbackOpen} onOpenChange={setFeedbackOpen}>
                <PopoverTrigger asChild>
                  <SidebarMenuButton className={cn("flex w-full items-center rounded-md px-3 py-2 text-left text-sm", feedbackOpen ? "bg-white/10" : "hover:bg-white/5")}>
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
            )}
            {/* Mobile trigger button */}
            {isMobile && (
              <SidebarMenuButton
                className={cn("flex w-full items-center rounded-md px-3 py-2 text-left text-sm", feedbackOpen ? "bg-white/10" : "hover:bg-white/5")}
                onClick={() => setFeedbackOpen(true)}
              >
                <Send className="mr-3 h-4 w-4" />
                Feedback
              </SidebarMenuButton>
            )}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    );
}
