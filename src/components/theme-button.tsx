"use client";

import { Computer, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function ModeToggle() {
  const { setTheme } = useTheme();

  // Example custom themes
  const customThemes = [
    {
      name: "Clean Slate",
      value: "clean-slate",
      colors: ["#818cf8", "#374151", "#2d3a48", "#4b5563"],
    },
    {
      name: "Light Slate",
      value: "clean-slate-light",
      colors: ["#6366f1", "#1e293b", "#2d3a48", "#4b5563"],
    },
    {
      name: "Coffee",
      value: "caffeine-light",
      colors: ["#ffdfb5", "#644a40", "#393028", "#201e18"],
    },
    {
      name: "Dark Coffee",
      value: "caffeine",
      colors: ["#ffe0c2", "#582d1d", "#393028", "#201e18"],
    },
    {
      name: "Solar Dusk",
      value: "solar-dusk",
      colors: ["#b45309", "#f2daba", "#463a41", "#2a2024"],
    },
    {
      name: "Solar Flash",
      value: "solar-dusk-light",
      colors: ["#b45309", "#f2daba", "#e4c090", "#e4d9bc"],
    },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="w-full" asChild>
        <div className="flex cursor-pointer select-none items-center gap-2">
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          Theme
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")} className="cursor-pointer">
          <Sun />
          Pledgy Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")} className="cursor-pointer">
          <Moon />
          Pledgy Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")} className="cursor-pointer">
          <Computer />
          System
        </DropdownMenuItem>
        <DropdownMenuSeparator />

        {customThemes.map((theme) => (
          <DropdownMenuItem
            key={theme.value}
            className="relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-2 text-sm hover:bg-secondary/50"
            onClick={() => setTheme(theme.value)}
          >
            <div className="flex gap-0.5">
              {theme.colors.map((color, i) => (
                <div key={i} className="h-3 w-3 rounded-sm border border-muted" style={{ backgroundColor: color }} />
              ))}
            </div>
            <div className="flex flex-1 items-center gap-2">
              <span className="text-sm font-medium capitalize">{theme.name}</span>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
