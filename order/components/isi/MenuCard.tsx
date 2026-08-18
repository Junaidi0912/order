"use client";

import { Menu, ItemKeranjang } from "@/types";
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
  const stokHabis = menu.stok <= 0;
  const stokMaksimal = jumlah >= menu.stok;
  const tidakBisaTambah = !menu.tersedia || stokHabis || stokMaksimal;
  const nonaktif = !menu.tersedia || stokHabis;

  return (
    <div
      className="menu-card bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm flex flex-col"
      style={{ opacity: nonaktif ? 0.6 : 1 }}
    >
      {/* Foto — tinggi FIXED, tidak boleh meluber */}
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

        {/* Overlay stok habis */}
        {nonaktif && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
              {stokHabis ? "Stok Habis" : "Tidak Tersedia"}
            </span>
          </div>
        )}

        {/* Badge stok */}
        {!nonaktif && (
          <div className="absolute top-2 right-2">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${menu.stok <= 5 ? "bg-red-100 text-red-600" : "bg-white/90 text-gray-600"}`}>
              Stok: {menu.stok}
            </span>
          </div>
        )}

        {/* Badge jenis */}
        <div className="absolute top-2 left-2">
          <span className="text-xs bg-white/90 px-2 py-0.5 rounded-full text-gray-500 font-medium">
            {menu.jenis === "minuman" ? "🥤" : "🍱"}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col justify-between flex-1 gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="font-bold text-slate-900 text-sm md:text-base line-clamp-1" title={menu.nama}>
            {menu.nama}
          </h3>
          {menu.deskripsi ? (
            <p className="text-xs text-slate-500 line-clamp-2 font-normal leading-relaxed h-8">
              {menu.deskripsi}
            </p>
          ) : (
            <div className="h-8 text-xs text-slate-400 italic font-normal">Tidak ada deskripsi.</div>
          )}
          <p className="font-bold text-sm text-sky-700 mt-0.5">
            Rp {menu.harga.toLocaleString("id-ID")}
          </p>
        </div>

        {jumlah === 0 ? (
          <button
            className={`w-full py-2 rounded-xl text-sm font-bold tracking-wide transition-all ${
              tidakBisaTambah
                ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                : "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95 shadow-sm"
            }`}
            onClick={() => !tidakBisaTambah && onTambah(menu)}
            disabled={tidakBisaTambah}
          >
            {stokHabis ? "Habis" : "+ Tambah"}
          </button>
        ) : (
          <div className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-xl px-2 py-1">
            <button
              className="w-7 h-7 rounded-lg bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:bg-slate-100 active:scale-95 transition-all"
              onClick={() => onKurang(menu.id)}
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
              onClick={() => !tidakBisaTambah && onTambah(menu)}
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