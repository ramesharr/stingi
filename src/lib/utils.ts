import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function money(n: number) {
  return `$${n.toFixed(2)}`;
}

export function pctOff(price: number, regular: number) {
  if (regular <= 0) return 0;
  return Math.max(0, Math.round((1 - price / regular) * 100));
}
