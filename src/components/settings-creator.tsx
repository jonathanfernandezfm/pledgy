"use client";

import { NavMain } from "@/components/nav-main";
import { NavProjects } from "@/components/nav-projects";
import { NavSecondary } from "@/components/nav-secondary";
import {
  BookOpen,
  Frame,
  GitFork,
  LifeBuoy,
  Map,
  PieChart,
  Send,
  Settings2,
  UserRound,
} from "lucide-react";

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Rewards",
      url: "/creator/rewards",
      icon: GitFork,
      isActive: true,
      items: [
        {
          title: "Items",
          url: "/creator/rewards/items",
        },
        {
          title: "Royalties",
          url: "/creator/rewards/royalties",
        },
        {
          title: "Other",
          url: "#",
        },
      ],
    },
    {
      title: "Pledges",
      url: "/creator/pledges",
      icon: UserRound,
      items: [
        {
          title: "Dashboard",
          url: "#",
        },
        {
          title: "Users",
          url: "/creator/pledges/users",
        },
        {
          title: "Newsletter",
          url: "#",
        },
      ],
    },
    {
      title: "Documentation",
      url: "#",
      icon: BookOpen,
      items: [
        {
          title: "Introduction",
          url: "#",
        },
        {
          title: "Get Started",
          url: "#",
        },
        {
          title: "Tutorials",
          url: "#",
        },
        {
          title: "Changelog",
          url: "#",
        },
      ],
    },
    {
      title: "Settings",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "General",
          url: "#",
        },
        {
          title: "Team",
          url: "#",
        },
        {
          title: "Billing",
          url: "#",
        },
        {
          title: "Limits",
          url: "#",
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
      name: "Design Engineering",
      url: "#",
      icon: Frame,
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: PieChart,
    },
    {
      name: "Travel",
      url: "#",
      icon: Map,
    },
  ],
};

export function SettingsCreator() {
  return (
    <>
      <NavMain items={data.navMain} />
      <NavProjects projects={data.projects} />
      <NavSecondary items={data.navSecondary} className="mt-auto" />
    </>
  );
}
