import { env } from "@/env";
import { type CampaignParsed } from "@/schemas/Campaign";
import { type User } from "@prisma/client";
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
  if (url.includes(env.NEXT_PUBLIC_S3_URL)) return `/api/images${url.replace(env.NEXT_PUBLIC_S3_URL, "")}`;
  return url;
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

export function getMaxFileSizeFiles(planName: string | undefined) {
  if (!planName) return 1_073_741_824; // Free: 1GB
  if (planName.includes("Plus")) return 3_221_225_472; // Plus: 3GB
  if (planName.includes("Pro")) return 5_368_709_120; // Pro: 5GB
  return 1_073_741_824; // Default to Free: 1GB
}

export function getMaxFileSizeImages(planName: string | undefined) {
  if (!planName) return 10_485_760; // Free: 10MB
  if (planName.includes("Plus")) return 20_971_520; // Plus: 20MB
  if (planName.includes("Pro")) return -1; // Pro: Unlimited
  return 10_485_760; // Default to Free: 10MB
}

export function getMaxStorageSize(planName?: string | null) {
  if (!planName) return 53_687_091_200; // Free: 50GB
  if (planName.includes("Plus")) return 268_435_456_000; // Plus: 250GB
  if (planName.includes("Pro")) return 5_497_558_138_880; // Pro: 5TB
  return 53_687_091_200; // Default to Free: 50GB
}

export const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return bytes + " B";
  else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  else if (bytes < 1073741824) return (bytes / 1048576).toFixed(1) + " MB";
  else if (bytes < 1099511627776) return (bytes / 1073741824).toFixed(1) + " GB";
  else return (bytes / 1099511627776).toFixed(1) + " TB";
};

export const extractAllowedCampaigns = (user: User) => {
  const allowedCampaigns: CampaignParsed[] = [];
  if (user.allowedCampaigns) {
    if (Array.isArray(user.allowedCampaigns)) {
      user.allowedCampaigns.forEach((item) => {
        allowedCampaigns.push(item as unknown as CampaignParsed);
      });
    }
  }

  return allowedCampaigns;
};
