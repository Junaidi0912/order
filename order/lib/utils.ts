import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

import { VarianDipilih } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function cartItemKey(menuId: string, opsiDipilih: string[] = [], varianDipilih: VarianDipilih[] = []) {
  const opsiStr = [...opsiDipilih].sort().join("|");
  const varianStr = [...varianDipilih].map(v => `${v.nama}:${v.jumlah}`).sort().join("|");
  return `${menuId}::${opsiStr}::${varianStr}`;
}

export function formatOpsiLabel(opsiDipilih?: string[]) {
  if (!opsiDipilih?.length) return "";
  return opsiDipilih.join(", ");
}

export function formatVarianLabel(varianDipilih?: VarianDipilih[]) {
  if (!varianDipilih?.length) return "";
  return varianDipilih.map(v => `${v.jumlah}x ${v.nama}`).join(", ");
}
