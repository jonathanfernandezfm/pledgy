"use client";

import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

export function HeaderActionButton() {
  const pathname = usePathname();

  const buttonInfo = useMemo(() => {
    switch (pathname) {
      case "/creator/items":
        return {
          label: "New Item",
        };
      case "/settings":
        return {
          label: "Settings",
        };
      default:
        return null;
    }
  }, []);

  if (!buttonInfo) return <></>;

  return <Button>{buttonInfo?.label}</Button>;
}
