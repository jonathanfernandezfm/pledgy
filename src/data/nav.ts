import { Bell, BoxIcon, EyeIcon, LayoutDashboard, MessageCircleHeart, Settings, UserRound } from "lucide-react";

export const navItems = {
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
          title: "Preview",
          url: "/creator/preview",
          icon: EyeIcon,
        }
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
          title: "Settings",
          url: "/creator/settings",
          icon: Settings,
        },
        {
          title: "Notifications",
          url: "/creator/notifications",
          icon: Bell,
        },
      ],
    },
  ],
};
