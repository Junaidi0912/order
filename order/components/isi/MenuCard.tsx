"use client";

import { Menu, ItemKeranjang } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus } from "lucide-react";
import Image from "next/image";

type Props = {
  menu: Menu;
  keranjang: ItemKeranjang[];
  onTambah: (menu: Menu) => void;
  onKurang: (menuId: string) => void;
};

export default function MenuCard({ menu, keranjang, onTambah, onKurang }: Props) {
  const item = keranjang.find((k) => k.menu.id === menu.id);
  const jumlah = item?.jumlah ?? 0;

  return (
    <Card className={`overflow-hidden transition-opacity ${!menu.tersedia ? "opacity-50 pointer-events-none" : ""}`}>
      <div className="relative w-full h-40 bg-muted">
        {menu.foto_url ? (
          <Image
            src={menu.foto_url}
            alt={menu.nama}
            fill
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
            Tidak ada foto
          </div>
        )}
        {!menu.tersedia && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <Badge variant="destructive">Tidak Tersedia</Badge>
          </div>
        )}
      </div>

      <CardContent className="p-3 space-y-2">
        <div>
          <p className="font-semibold text-sm leading-tight">{menu.nama}</p>
          <p className="text-xs text-muted-foreground">{menu.kategori}</p>
        </div>

        <p className="font-bold text-sm">
          Rp {menu.harga.toLocaleString("id-ID")}
        </p>

        {jumlah === 0 ? (
          <Button
            size="sm"
            className="w-full"
            onClick={() => onTambah(menu)}
            disabled={!menu.tersedia}
          >
            <Plus className="w-4 h-4 mr-1" /> Tambah
          </Button>
        ) : (
          <div className="flex items-center justify-between">
            <Button
              size="icon"
              variant="outline"
              className="h-8 w-8"
              onClick={() => onKurang(menu.id)}
            >
              <Minus className="w-4 h-4" />
            </Button>
            <span className="font-bold text-sm">{jumlah}</span>
            <Button
              size="icon"
              className="h-8 w-8"
              onClick={() => onTambah(menu)}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}