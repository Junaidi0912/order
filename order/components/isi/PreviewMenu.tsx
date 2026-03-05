"use client";

import { Menu } from "@/types";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

type Props = {
  menuList: Menu[];
};

export default function PreviewMenu({ menuList }: Props) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">
          <Eye className="w-4 h-4 mr-2" /> Preview Menu
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Preview Tampilan Menu</SheetTitle>
        </SheetHeader>
        <div className="grid grid-cols-2 gap-3 mt-4">
          {menuList.map((menu) => (
            <div
              key={menu.id}
              className={`rounded-lg border overflow-hidden ${!menu.tersedia ? "opacity-50" : ""}`}
            >
              <div className="relative h-28 bg-muted">
                {menu.foto_url ? (
                  <Image src={menu.foto_url} alt={menu.nama} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                    No Image
                  </div>
                )}
                {!menu.tersedia && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <Badge variant="destructive" className="text-xs">Tidak Tersedia</Badge>
                  </div>
                )}
              </div>
              <div className="p-2">
                <p className="text-xs font-semibold truncate">{menu.nama}</p>
                <p className="text-xs text-muted-foreground">{menu.kategori}</p>
                <p className="text-xs font-bold mt-1">Rp {menu.harga.toLocaleString("id-ID")}</p>
              </div>
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}