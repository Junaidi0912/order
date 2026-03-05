"use client";

import { ItemKeranjang } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type Props = {
  open: boolean;
  nama: string;
  kelas: string;
  keranjang: ItemKeranjang[];
  totalHarga: number;
  loading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function KonfirmasiOrder({
  open,
  nama,
  kelas,
  keranjang,
  totalHarga,
  loading,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Konfirmasi Pesanan</DialogTitle>
          <DialogDescription>
            Periksa kembali pesanan sebelum dikonfirmasi
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div className="space-y-1">
            <p><span className="text-muted-foreground">Nama:</span> <strong>{nama}</strong></p>
            <p><span className="text-muted-foreground">Kelas:</span> <strong>{kelas}</strong></p>
          </div>

          <div className="border rounded-md divide-y">
            {keranjang.map((item) => (
              <div key={item.menu.id} className="flex justify-between px-3 py-2">
                <span>{item.menu.nama} x{item.jumlah}</span>
                <span className="font-medium">
                  Rp {(item.menu.harga * item.jumlah).toLocaleString("id-ID")}
                </span>
              </div>
            ))}
          </div>

          <div className="flex justify-between font-bold text-base border-t pt-2">
            <span>Total</span>
            <span>Rp {totalHarga.toLocaleString("id-ID")}</span>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            Batal
          </Button>
          <Button onClick={onConfirm} disabled={loading}>
            {loading ? "Memproses..." : "Konfirmasi Pesanan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}