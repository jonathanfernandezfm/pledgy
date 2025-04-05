import { clsx, type ClassValue } from "clsx";
import crypto from "crypto";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function capitalize(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function hash() {
  const timestamp = Date.now();
  const randomHash = crypto.randomBytes(6).toString("hex");
  return `${timestamp}-${randomHash}`;
}

export function generateLink(url?: string) {
  if (!url) return "";
  return `/api/images${url.replace("https://patreon-delivery.nbg1.your-objectstorage.com", "")}`;
}

export function formatMonthYear(inputDate: Date | string): string {
  const date = new Date(inputDate);

  if (isNaN(date.getTime())) {
    throw new Error("Invalid date input");
  }

  const options: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };
  return date.toLocaleDateString("en-US", options);
}
