"use client";

import { useState, useEffect } from "react";
import { Menu, VarianDipilih } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Plus, Minus, Check, AlertCircle } from "lucide-react";
import Image from "next/image";

type Props = {
  open: boolean;
  menu: Menu;
  existingCartQty?: number;
  onSimpan: (varianDipilih: VarianDipilih[]) => void;
  onCancel: () => void;
};

export default function VarianDialog({ open, menu, existingCartQty = 0, onSimpan, onCancel }: Props) {
  const varianList = menu.varian ?? [];
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (open) {
      const initial: Record<string, number> = {};
      varianList.forEach((v) => {
        initial[v] = 0;
      });
      setCounts(initial);
    }
  }, [open, menu]);

  const totalSelected = Object.values(counts).reduce((acc, curr) => acc + curr, 0);
  const sisaStokBisaDipesan = Math.max(0, menu.stok - existingCartQty);
  const sudahMencapaiLimit = totalSelected >= sisaStokBisaDipesan;

  function increment(v: string) {
    if (sudahMencapaiLimit) return;
    setCounts((prev) => ({ ...prev, [v]: (prev[v] || 0) + 1 }));
  }

  function decrement(v: string) {
    setCounts((prev) => ({ ...prev, [v]: Math.max(0, (prev[v] || 0) - 1) }));
  }

  function handleSimpan() {
    if (totalSelected > sisaStokBisaDipesan) return;
    const hasil: VarianDipilih[] = Object.entries(counts)
      .filter(([_, qty]) => qty > 0)
      .map(([nama, jumlah]) => ({ nama, jumlah }));
    onSimpan(hasil);
  }

  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent className="rounded-3xl max-w-sm border border-yellow-200 bg-white">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="relative w-14 h-14 rounded-2xl bg-yellow-100 overflow-hidden shrink-0">
              {menu.foto_url ? (
                <Image src={menu.foto_url} alt={menu.nama} fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl">
                  {menu.jenis === "minuman" ? "🥤" : "🍱"}
                </div>
              )}
            </div>
            <div>
              <DialogTitle className="text-slate-900 font-extrabold text-lg">{menu.nama}</DialogTitle>
              <DialogDescription className="text-yellow-700 font-semibold text-xs mt-0.5">
                Rp {menu.harga.toLocaleString("id-ID")} · Pilih Varian Rasa
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-3 py-2 max-h-[55vh] overflow-y-auto pr-1">
          {/* Information Stock Alert */}
          <div className="flex items-center justify-between bg-yellow-50 border border-yellow-200 px-3 py-2 rounded-2xl text-xs">
            <span className="font-bold text-slate-700">Maksimal Tambahan Porsi:</span>
            <span className={`font-black ${sisaStokBisaDipesan === 0 ? "text-rose-600" : "text-yellow-700"}`}>
              {sisaStokBisaDipesan - totalSelected} dari {sisaStokBisaDipesan} porsi
            </span>
          </div>

          {sudahMencapaiLimit && (
            <div className="flex items-center gap-1.5 text-[11px] text-rose-600 bg-rose-50 border border-rose-200 p-2 rounded-xl font-bold">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Batas maksimal stok porsi tercapai!</span>
            </div>
          )}

          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Varian yang tersedia:
          </p>
          {varianList.length === 0 ? (
            <p className="text-xs text-slate-400 italic">Tidak ada varian untuk menu ini.</p>
          ) : (
            <div className="space-y-2">
              {varianList.map((v) => {
                const qty = counts[v] || 0;
                const isSelected = qty > 0;
                const cantAddMore = sudahMencapaiLimit;

                return (
                  <div
                    key={v}
                    className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                      isSelected
                        ? "bg-yellow-50/80 border-yellow-400 shadow-xs"
                        : "bg-slate-50/50 border-slate-200 hover:border-yellow-200"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs ${
                          isSelected ? "bg-yellow-400 text-slate-900" : "bg-slate-200 text-slate-400"
                        }`}
                      >
                        {isSelected ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : "•"}
                      </div>
                      <span className="font-bold text-sm text-slate-800">{v}</span>
                    </div>

                    <div className="flex items-center gap-2 bg-white rounded-xl p-1 border border-slate-200 shadow-xs">
                      <button
                        type="button"
                        onClick={() => decrement(v)}
                        disabled={qty === 0}
                        className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-200 active:scale-95"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-5 text-center font-black text-xs text-slate-900">{qty}</span>
                      <button
                        type="button"
                        onClick={() => increment(v)}
                        disabled={cantAddMore}
                        className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold transition-all active:scale-95 shadow-xs ${
                          cantAddMore
                            ? "bg-slate-100 text-slate-300 cursor-not-allowed border border-slate-200"
                            : "bg-yellow-400 text-slate-900 hover:bg-yellow-500"
                        }`}
                      >
                        <Plus className="w-3 h-3 stroke-[3]" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            className="rounded-2xl font-bold border-slate-200"
            onClick={onCancel}
          >
            Batal
          </Button>
          <Button
            type="button"
            className="rounded-2xl font-extrabold bg-yellow-400 text-slate-900 hover:bg-yellow-500 shadow-md"
            disabled={totalSelected === 0 || totalSelected > sisaStokBisaDipesan}
            onClick={handleSimpan}
          >
            {totalSelected > 0 ? `Masukkan (${totalSelected})` : "Pilih Varian"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
