"use client";

import { NavMain } from "@/components/nav-main";
import { navData } from "@/data/nav";

export function SettingsCreator() {
  return (
    <>
      <NavMain items={navData.navMain} />
    </>
  );
}
