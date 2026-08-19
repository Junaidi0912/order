import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function cartItemKey(menuId: string, opsiDipilih: string[] = []) {
  return `${menuId}::${[...opsiDipilih].sort().join("|")}`;
}

export function formatOpsiLabel(opsiDipilih?: string[]) {
  if (!opsiDipilih?.length) return "";
  return opsiDipilih.join(", ");
}
