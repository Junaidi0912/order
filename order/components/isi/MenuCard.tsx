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
      <div className="p-3 flex flex-col gap-2 flex-1">
        <div>
          <p className="font-semibold text-sm leading-tight text-gray-800 truncate">{menu.nama}</p>
          {menu.kategori && (
            <p className="text-xs text-gray-400 mt-0.5 truncate">{menu.kategori}</p>
          )}
        </div>

        <p className="font-bold text-sm text-blue-600">
          Rp {menu.harga.toLocaleString("id-ID")}
        </p>

        {jumlah === 0 ? (
          <button
            className={`w-full py-1.5 rounded-xl text-sm font-semibold transition-all ${
              tidakBisaTambah
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-[#1a2744] text-white hover:bg-[#243357] active:scale-95"
            }`}
            onClick={() => !tidakBisaTambah && onTambah(menu)}
            disabled={tidakBisaTambah}
          >
            {stokHabis ? "Habis" : "+ Tambah"}
          </button>
        ) : (
          <div className="flex items-center justify-between bg-gray-50 rounded-xl px-2 py-1">
            <button
              className="w-7 h-7 rounded-lg bg-white shadow-sm flex items-center justify-center text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
              onClick={() => onKurang(menu.id)}
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="font-bold text-sm text-gray-800">{jumlah}</span>
            <button
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all active:scale-95 ${
                tidakBisaTambah
                  ? "bg-gray-100 text-gray-300 cursor-not-allowed"
                  : "bg-[#1a2744] text-white shadow-sm hover:bg-[#243357]"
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