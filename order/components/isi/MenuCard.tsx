"use client";

import { useState } from "react";
import { Menu, ItemKeranjang } from "@/types";
import { cartItemKey } from "@/lib/utils";
import { Plus, Minus } from "lucide-react";
import Image from "next/image";

type Props = {
  menu: Menu;
  keranjang: ItemKeranjang[];
  onTambah: (menu: Menu, opsiDipilih: string[]) => void;
  onKurang: (menuId: string, opsiDipilih: string[]) => void;
};

export default function MenuCard({ menu, keranjang, onTambah, onKurang }: Props) {
  const opsiList = menu.opsi ?? [];
  const [opsiDipilih, setOpsiDipilih] = useState<string[]>([]);

  const item = keranjang.find(
    (k) => cartItemKey(k.menu.id, k.opsi_dipilih ?? []) === cartItemKey(menu.id, opsiDipilih)
  );
  const jumlah = item?.jumlah ?? 0;
  const stokHabis = menu.stok <= 0;
  const stokMaksimal = jumlah >= menu.stok;
  const tidakBisaTambah = !menu.tersedia || stokHabis || stokMaksimal;
  const nonaktif = !menu.tersedia || stokHabis;

  function toggleOpsi(opsi: string) {
    setOpsiDipilih((prev) =>
      prev.includes(opsi) ? prev.filter((o) => o !== opsi) : [...prev, opsi]
    );
  }

  return (
    <div
      className="menu-card bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm flex flex-col"
      style={{ opacity: nonaktif ? 0.6 : 1 }}
    >
      <div className="relative w-full overflow-hidden bg-gray-100" style={{ height: "140px", flexShrink: 0 }}>
        {menu.foto_url ? (
          <Image
            src={menu.foto_url}
            alt={menu.nama}
            fill
            sizes="(max-width: 768px) 50vw, 33vw"
            className="object-cover"
            style={{ objectFit: "cover" }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">
            {menu.jenis === "minuman" ? "🥤" : "🍱"}
          </div>
        )}

        {nonaktif && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
              {stokHabis ? "Stok Habis" : "Tidak Tersedia"}
            </span>
          </div>
        )}

        {!nonaktif && (
          <div className="absolute top-2 right-2">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${menu.stok <= 5 ? "bg-red-100 text-red-600" : "bg-white/90 text-gray-600"}`}>
              Stok: {menu.stok}
            </span>
          </div>
        )}

        <div className="absolute top-2 left-2">
          <span className="text-xs bg-white/90 px-2 py-0.5 rounded-full text-gray-500 font-medium">
            {menu.jenis === "minuman" ? "🥤" : "🍱"}
          </span>
        </div>
      </div>

      <div className="p-3 flex flex-col justify-between flex-1 gap-2">
        <div className="flex flex-col gap-1 min-h-0">
          <h3 className="font-bold text-slate-900 text-sm md:text-base line-clamp-1" title={menu.nama}>
            {menu.nama}
          </h3>
          {menu.deskripsi ? (
            <div
              className="text-xs text-slate-500 font-normal leading-relaxed max-h-12 overflow-y-auto overscroll-contain pr-1 scrollbar-thin"
              style={{ scrollbarWidth: "thin" }}
            >
              {menu.deskripsi}
            </div>
          ) : (
            <div className="text-xs text-slate-400 italic font-normal">Tidak ada deskripsi.</div>
          )}
          <p className="font-bold text-sm text-sky-700 mt-0.5">
            Rp {menu.harga.toLocaleString("id-ID")}
          </p>
        </div>

        {opsiList.length > 0 && (
          <div className="space-y-1.5 border-t border-slate-100 pt-2">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Pilihan</p>
            <div className="flex flex-col gap-1">
              {opsiList.map((opsi) => (
                <label
                  key={opsi}
                  className="flex items-center gap-2 cursor-pointer group"
                >
                  <input
                    type="checkbox"
                    checked={opsiDipilih.includes(opsi)}
                    onChange={() => toggleOpsi(opsi)}
                    className="sr-only"
                  />
                  <div
                    className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-all ${
                      opsiDipilih.includes(opsi)
                        ? "bg-primary border-primary"
                        : "border-slate-300 group-hover:border-sky-400 bg-white"
                    }`}
                  >
                    {opsiDipilih.includes(opsi) && (
                      <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className="text-xs text-slate-600 leading-tight">{opsi}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {jumlah === 0 ? (
          <button
            className={`w-full py-2 rounded-xl text-sm font-bold tracking-wide transition-all ${
              tidakBisaTambah
                ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                : "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95 shadow-sm"
            }`}
            onClick={() => !tidakBisaTambah && onTambah(menu, opsiDipilih)}
            disabled={tidakBisaTambah}
          >
            {stokHabis ? "Habis" : "+ Tambah"}
          </button>
        ) : (
          <div className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-xl px-2 py-1">
            <button
              className="w-7 h-7 rounded-lg bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:bg-slate-100 active:scale-95 transition-all"
              onClick={() => onKurang(menu.id, opsiDipilih)}
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="font-bold text-sm text-slate-800">{jumlah}</span>
            <button
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all active:scale-95 ${
                tidakBisaTambah
                  ? "bg-slate-100 text-slate-300 cursor-not-allowed"
                  : "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
              }`}
              onClick={() => !tidakBisaTambah && onTambah(menu, opsiDipilih)}
              disabled={tidakBisaTambah}
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
