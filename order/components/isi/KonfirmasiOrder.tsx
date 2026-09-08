"use client";

import { ItemKeranjang } from "@/types";
import { formatOpsiLabel, formatVarianLabel, cartItemKey } from "@/lib/utils";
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
      <DialogContent className="rounded-3xl max-w-sm border border-yellow-200 bg-white">
        <DialogHeader>
          <DialogTitle className="text-slate-900 font-black text-lg flex items-center gap-2">💛 Konfirmasi Pesanan</DialogTitle>
          <DialogDescription className="text-slate-500">
            Periksa kembali detail pesanan Anda sebelum dikonfirmasi
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-sm py-2">
          <div className="space-y-1 bg-yellow-50/70 p-3.5 rounded-2xl border border-yellow-200">
            <p className="text-slate-700"><span className="font-bold text-slate-500">Nama:</span> <strong className="text-slate-900">{nama}</strong></p>
            <p className="text-slate-700"><span className="font-bold text-slate-500">Kelas / Bagian:</span> <strong className="text-slate-900">{kelas}</strong></p>
            {request?.trim() && (
              <p className="text-slate-700 pt-1.5 border-t border-yellow-200">
                <span className="font-bold text-slate-500">Catatan:</span>{" "}
                <strong className="text-slate-900 font-semibold">{request}</strong>
              </p>
            )}
          </div>

          <div className="border border-yellow-200 rounded-2xl divide-y divide-yellow-100 overflow-hidden bg-white shadow-xs">
            {keranjang.map((item) => {
              const itemKey = cartItemKey(item.menu.id, item.opsi_dipilih, item.varian_dipilih);
              return (
                <div key={itemKey} className="px-4 py-3 text-xs md:text-sm">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-900 font-bold">
                      {item.menu.nama} <span className="text-yellow-600 font-black">×{item.jumlah}</span>
                    </span>
                    <span className="font-black text-slate-900 shrink-0">
                      Rp {(item.menu.harga * item.jumlah).toLocaleString("id-ID")}
                    </span>
                  </div>
                  {item.varian_dipilih && item.varian_dipilih.length > 0 && (
                    <p className="text-[11px] text-amber-700 font-semibold mt-0.5">
                      {formatVarianLabel(item.varian_dipilih)}
                    </p>
                  )}
                  {item.opsi_dipilih && item.opsi_dipilih.length > 0 && (
                    <p className="text-[11px] text-slate-500 mt-0.5">Req: {formatOpsiLabel(item.opsi_dipilih)}</p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-between font-black text-base border-t border-yellow-200 pt-3 text-slate-900">
            <span>Total Pembayaran</span>
            <span className="text-yellow-600 font-black text-lg">Rp {totalHarga.toLocaleString("id-ID")}</span>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" className="rounded-2xl font-bold border-slate-200" onClick={onCancel} disabled={loading}>
            Batal
          </Button>
          <Button
            className="rounded-2xl font-black bg-slate-900 text-yellow-400 hover:bg-slate-800 shadow-md"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Memproses..." : "Konfirmasi Pesanan →"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}