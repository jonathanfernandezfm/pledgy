"use client";

import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { usePathname } from "next/navigation";
import { Fragment, useMemo } from "react";

export function BreadcrumbData() {
  const pathname = usePathname();

  const pathnameSections = useMemo(() => {
    return pathname.split("/").filter(Boolean);
  }, [pathname]);

  return (
    <>
      {pathnameSections.slice(1).map((section, index) => (
        <Fragment key={index}>
          <BreadcrumbItem key={index}>
            <BreadcrumbLink
              href={`/${pathnameSections.slice(0, index + 2).join("/")}`}
              className="capitalize"
            >
              {section}
            </BreadcrumbLink>
          </BreadcrumbItem>
          {index < pathnameSections.slice(1).length - 1 && (
            <BreadcrumbSeparator className="hidden md:block" />
          )}
        </Fragment>
      ))}
    </>
  );
}
