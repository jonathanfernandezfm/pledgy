import { env } from "@/env";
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

export function getImagesLink(url?: string) {
  if (!url) return "";
  return `/api/images${url.replace(env.NEXT_PUBLIC_S3_URL, "")}`;
}

export function getFilesLink(url?: string) {
  if (!url) return "";
  return `/api/files${url.replace(env.NEXT_PUBLIC_S3_URL, "")}`;
}

export function formatMonthYear(inputDate: Date | string): string {
  const date = new Date(inputDate);

  if (isNaN(date.getTime())) {
    throw new Error("Invalid date input");
  }

  const options: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };
  return date.toLocaleDateString("en-US", options);
}

export function generateColorFromString(str: string) {
  // Create a hash from the string
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  // Convert hash to a hue value (0-360)
  const hue = hash % 360;

  // Use moderate saturation and lightness for eye-appealing colors
  // Adjust lightness to ensure good contrast with text
  const saturation = 65; // Moderate saturation
  const lightness = 65; // Moderate lightness for good contrast with white text

  // Return the HSL color
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

export async function getPresignedDownloadUrls(keys: string[]) {
  const res = await fetch(`/api/files/all?keys=${encodeURIComponent(JSON.stringify(keys))}`);
  if (!res.ok) throw new Error("Failed to fetch download URLs");
  return (await res.json()) as { key: string; url: string }[];
}

export function getMaxFileSize(planName: string | undefined) {
  if (!planName) return 1_073_741_824; // Free: 1GB
  if (planName.includes("pro")) return 5_368_709_120; // Pro: 5GB
  if (planName.includes("plus")) return 3_221_225_472; // Plus: 3GB
  return 1_073_741_824; // Default to Free: 1GB
}
