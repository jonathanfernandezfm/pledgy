"use client";

import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  switch (status) {
    case "published":
      return <Badge className="h-fit bg-green-500">Published</Badge>;
    case "draft":
      return (
        <Badge variant="outline" className="h-fit bg-gray-500">
          Draft
        </Badge>
      );
    case "scheduled":
      return <Badge className="h-fit bg-blue-500">Scheduled</Badge>;
    default:
      return (
        <Badge variant="secondary" className="h-fit">
          {status}
        </Badge>
      );
  }
}
