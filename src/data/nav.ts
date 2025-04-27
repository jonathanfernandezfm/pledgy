import { Bell, BoxIcon, LayoutDashboard, LifeBuoy, MessageCircleHeart, Send, Settings, Share2, Trophy, UserRound } from "lucide-react";

export const navData = {
  navMain: [
    {
      items: [
        {
          title: "Dashboard",
          url: "/creator/dashboard",
          icon: LayoutDashboard,
        },
      ],
    },
    {
      title: "Platform",
      items: [
        {
          title: "Items",
          url: "/creator/items",
          icon: BoxIcon,
        },
        {
          title: "Royalties",
          url: "/creator/royalties",
          icon: Trophy,
        },
      ],
    },
    {
      title: "Users",
      items: [
        {
          title: "Pledges",
          url: "/creator/pledges",
          icon: UserRound,
        },
      ],
    },
    {
      title: "Socials",
      items: [
        {
          title: "Network",
          url: "/creator/network",
          icon: Share2,
        },
        {
          title: "Community",
          url: "/creator/community",
          icon: MessageCircleHeart,
        },
      ],
    },
    {
      title: "Settings",
      items: [
        {
          title: "Configuration",
          url: "/creator/configuration",
          icon: Settings,
        },
        {
          title: "Notifications",
          url: "/creator/notifications",
          icon: Bell,
        },
      ],
    },
    {
      className: "mt-auto",
      items: [
        {
          title: "Support",
          url: "/creator/support",
          icon: LifeBuoy,
        },
        {
          title: "Feedback",
          url: "/creator/feedback",
          icon: Send,
        },
      ],
    },
  ],
};
