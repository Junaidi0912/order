"use client";

import { ItemKeranjang } from "@/types";
import { formatOpsiLabel } from "@/lib/utils";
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
  request?: string;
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
  request,
  totalHarga,
  loading,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent className="rounded-2xl max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-primary font-black text-lg flex items-center gap-2">🌊 Konfirmasi Pesanan</DialogTitle>
          <DialogDescription className="text-slate-500">
            Periksa kembali detail pesanan Anda sebelum dikonfirmasi
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-sm py-2">
          <div className="space-y-1 bg-sky-50/50 p-3 rounded-xl border border-sky-100/50">
            <p className="text-slate-600"><span className="font-semibold text-slate-500">Nama:</span> <strong className="text-slate-900">{nama}</strong></p>
            <p className="text-slate-600"><span className="font-semibold text-slate-500">Kelas / Bagian:</span> <strong className="text-slate-900">{kelas}</strong></p>
            {request?.trim() && (
              <p className="text-slate-600 pt-1 border-t border-sky-100/80">
                <span className="font-semibold text-slate-500">Request:</span>{" "}
                <strong className="text-slate-900 font-medium">{request}</strong>
              </p>
            )}
          </div>

          <div className="border border-sky-100 rounded-xl divide-y divide-sky-50 overflow-hidden bg-white shadow-sm">
            {keranjang.map((item) => (
              <div key={`${item.menu.id}-${item.opsi_dipilih?.join("-")}`} className="px-4 py-2.5 text-xs md:text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-700 font-medium">
                    {item.menu.nama} <span className="text-sky-600 font-bold">×{item.jumlah}</span>
                  </span>
                  <span className="font-bold text-slate-900 shrink-0">
                    Rp {(item.menu.harga * item.jumlah).toLocaleString("id-ID")}
                  </span>
                </div>
                {(item.opsi_dipilih?.length ?? 0) > 0 && (
                  <p className="text-[11px] text-slate-500 mt-0.5">{formatOpsiLabel(item.opsi_dipilih)}</p>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-between font-black text-base border-t border-sky-100 pt-3 text-sky-800">
            <span>Total Pembayaran</span>
            <span>Rp {totalHarga.toLocaleString("id-ID")}</span>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" className="rounded-xl font-bold border-slate-200" onClick={onCancel} disabled={loading}>
            Batal
          </Button>
          <Button className="rounded-xl font-bold" onClick={onConfirm} disabled={loading}>
            {loading ? "Memproses..." : "Konfirmasi Pesanan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}