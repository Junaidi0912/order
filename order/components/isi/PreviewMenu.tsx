"use client";

import { Menu } from "@/types";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Eye } from "lucide-react";
import Image from "next/image";

type Props = { menuList: Menu[] };

export default function PreviewMenu({ menuList }: Props) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all shadow-sm">
          <Eye className="w-4 h-4" /> Preview
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto bg-[#f8f9fc]">
        <SheetHeader className="mb-4">
          <SheetTitle className="text-[#1a2744]">Preview Tampilan Menu</SheetTitle>
        </SheetHeader>
        <div className="grid grid-cols-2 gap-3">
          {menuList.map((menu) => (
            <div key={menu.id} className={`bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm ${!menu.tersedia ? "opacity-50" : ""}`}>
              <div className="relative h-24 bg-gray-100">
                {menu.foto_url ? (
                  <Image src={menu.foto_url} alt={menu.nama} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl">
                    {menu.jenis === "minuman" ? "🥤" : "🍱"}
                  </div>
                )}
                {(!menu.tersedia || menu.stok <= 0) && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">Habis</span>
                  </div>
                )}
              </div>
              <div className="p-2">
                <p className="text-xs font-semibold truncate text-gray-800">{menu.nama}</p>
                <p className="text-xs text-gray-400">{menu.kategori}</p>
                <p className="text-xs font-bold text-blue-600 mt-1">Rp {menu.harga.toLocaleString("id-ID")}</p>
              </div>
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}