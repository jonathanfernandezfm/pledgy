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
          url: "/creator/rewards/items",
          icon: BoxIcon,
        },
        {
          title: "Royalties",
          url: "/creator/rewards/royalties",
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
  ],
  navSecondary: [
    {
      title: "Support",
      url: "#",
      icon: LifeBuoy,
    },
    {
      title: "Feedback",
      url: "#",
      icon: Send,
    },
  ],
  projects: [
    {
      title: "Socials",
      items: [
        {
          title: "Network",
          url: "#",
          icon: Share2,
        },
        {
          title: "Community",
          url: "#",
          icon: MessageCircleHeart,
        },
      ],
    },
    {
      title: "Settings",
      items: [
        {
          title: "Configuration",
          url: "#",
          icon: Settings,
        },
        {
          title: "Notifications",
          url: "#",
          icon: Bell,
        },
      ],
    },
  ],
};
