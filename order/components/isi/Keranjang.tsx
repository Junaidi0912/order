"use client";

import { ItemKeranjang } from "@/types";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type Props = {
  keranjang: ItemKeranjang[];
  onHapus: (menuId: string) => void;
  onCheckout: () => void;
};

export default function Keranjang({ keranjang, onHapus, onCheckout }: Props) {
  const totalItem = keranjang.reduce((acc, item) => acc + item.jumlah, 0);
  const totalHarga = keranjang.reduce(
    (acc, item) => acc + item.menu.harga * item.jumlah,
    0
  );

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="relative">
          <ShoppingCart className="w-5 h-5" />
          {totalItem > 0 && (
            <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
              {totalItem}
            </Badge>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>Keranjang ({totalItem} item)</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {keranjang.length === 0 ? (
            <p className="text-center text-muted-foreground text-sm mt-10">
              Keranjang kosong
            </p>
          ) : (
            keranjang.map((item) => (
              <div key={item.menu.id} className="flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.menu.nama}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.jumlah} x Rp {item.menu.harga.toLocaleString("id-ID")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold whitespace-nowrap">
                    Rp {(item.menu.harga * item.jumlah).toLocaleString("id-ID")}
                  </p>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-destructive"
                    onClick={() => onHapus(item.menu.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        {keranjang.length > 0 && (
          <div className="border-t pt-4 space-y-3">
            <div className="flex justify-between font-bold">
              <span>Total</span>
              <span>Rp {totalHarga.toLocaleString("id-ID")}</span>
            </div>
            <Button className="w-full" onClick={onCheckout}>
              Pesan Sekarang
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}