import type { SVGProps } from "react";
import React from "react";

export function PatreonIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="14" cy="9" r="5" fill="#FF424D" stroke="#FF424D" />
      <rect x="3" y="4" width="4" height="16" fill="#FF424D" stroke="#FF424D" />
    </svg>
  );
}
