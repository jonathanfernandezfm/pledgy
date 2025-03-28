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
