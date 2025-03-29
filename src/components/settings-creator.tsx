"use client";

import { NavMain } from "@/components/nav-main";
import { NavProjects } from "@/components/nav-projects";
import { NavSecondary } from "@/components/nav-secondary";
import { navData } from "@/data/nav";

export function SettingsCreator() {
  return (
    <>
      <NavMain items={navData.navMain} />
      <NavProjects projects={navData.projects} />
      <NavSecondary items={navData.navSecondary} className="mt-auto" />
    </>
  );
}
