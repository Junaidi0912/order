"use client";

import { useState } from "react";
import { Menu, ItemKeranjang, VarianDipilih } from "@/types";
import { cartItemKey } from "@/lib/utils";
import { Plus, Minus, Layers } from "lucide-react";
import Image from "next/image";
import VarianDialog from "./VarianDialog";

type Props = {
  menu: Menu;
  keranjang: ItemKeranjang[];
  onTambah: (menu: Menu, opsiDipilih: string[], varianDipilih?: VarianDipilih[]) => void;
  onKurang: (menuId: string, opsiDipilih: string[], varianDipilih?: VarianDipilih[]) => void;
};

export default function MenuCard({ menu, keranjang, onTambah, onKurang }: Props) {
  const opsiList = menu.opsi ?? [];
  const hasVarian = (menu.varian?.length ?? 0) > 0;
  const [opsiDipilih, setOpsiDipilih] = useState<string[]>([]);
  const [showVarianModal, setShowVarianModal] = useState(false);

  // Total item dari menu ini di keranjang (termasuk berbagai varian)
  const totalItemMenuIni = keranjang
    .filter((k) => k.menu.id === menu.id)
    .reduce((acc, curr) => acc + curr.jumlah, 0);

  const stokHabis = menu.stok <= 0;
  const stokMaksimal = totalItemMenuIni >= menu.stok;
  const tidakBisaTambah = !menu.tersedia || stokHabis || stokMaksimal;
  const nonaktif = !menu.tersedia || stokHabis;

  function toggleOpsi(opsi: string) {
    setOpsiDipilih((prev) =>
      prev.includes(opsi) ? prev.filter((o) => o !== opsi) : [...prev, opsi]
    );
  }

  function handleTambahKlik() {
    if (tidakBisaTambah) return;
    if (hasVarian) {
      setShowVarianModal(true);
    } else {
      onTambah(menu, opsiDipilih);
    }
  }

  function handleSimpanVarian(vDipilih: VarianDipilih[]) {
    setShowVarianModal(false);
    onTambah(menu, opsiDipilih, vDipilih);
  }

  return (
    <>
      <div
        className="trilogii-card rounded-3xl overflow-hidden bg-white flex flex-col justify-between"
        style={{ opacity: nonaktif ? 0.65 : 1 }}
      >
        <div className="relative w-full overflow-hidden bg-yellow-50/50" style={{ height: "150px", flexShrink: 0 }}>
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
            <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center">
              <span className="bg-rose-500 text-white text-xs font-black px-2.5 py-1 rounded-full shadow-md">
                {stokHabis ? "Stok Habis" : "Tidak Tersedia"}
              </span>
            </div>
          )}

          {!nonaktif && (
            <div className="absolute top-2 right-2">
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full backdrop-blur-md shadow-xs ${
                  menu.stok <= 5 ? "bg-rose-500 text-white animate-pulse" : "bg-white/90 text-slate-700"
                }`}
              >
                {menu.stok <= 5 ? `🔥 Sisa ${menu.stok} Porsi!` : `Stok: ${menu.stok}`}
              </span>
            </div>
          )}

          <div className="absolute top-2 left-2">
            <span className="text-xs bg-white/90 backdrop-blur-md px-2 py-0.5 rounded-full text-slate-700 font-semibold shadow-xs">
              {menu.jenis === "minuman" ? "🥤 Minuman" : "🍱 Makanan"}
            </span>
          </div>
        </div>

        <div className="p-3.5 flex flex-col justify-between flex-1 gap-3">
          <div className="flex flex-col gap-1 min-h-0">
            <div className="flex items-center justify-between gap-1">
              <h3 className="font-extrabold text-slate-900 text-sm md:text-base line-clamp-1" title={menu.nama}>
                {menu.nama}
              </h3>
              {hasVarian && (
                <span className="shrink-0 bg-yellow-100 text-yellow-800 text-[10px] font-black px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                  <Layers className="w-3 h-3" /> Varian
                </span>
              )}
            </div>

            {/* Deskripsi Menu dengan fitur scrollable */}
            {menu.deskripsi ? (
              <div
                className="text-xs text-slate-500 font-normal leading-relaxed max-h-12 overflow-y-auto pr-1 scrollbar-thin"
                style={{ scrollbarWidth: "thin" }}
              >
                {menu.deskripsi}
              </div>
            ) : (
              <div className="text-xs text-slate-400 italic font-normal">Tidak ada deskripsi.</div>
            )}

            <p className="font-black text-base text-yellow-600 mt-1">
              Rp {menu.harga.toLocaleString("id-ID")}
            </p>
          </div>

          {opsiList.length > 0 && (
            <div className="space-y-1.5 border-t border-yellow-100 pt-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Request Tambahan</p>
              <div className="flex flex-col gap-1">
                {opsiList.map((opsi) => (
                  <label key={opsi} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={opsiDipilih.includes(opsi)}
                      onChange={() => toggleOpsi(opsi)}
                      className="sr-only"
                    />
                    <div
                      className={`w-4 h-4 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                        opsiDipilih.includes(opsi)
                          ? "bg-yellow-400 border-yellow-500 text-slate-900"
                          : "border-slate-300 group-hover:border-yellow-400 bg-white"
                      }`}
                    >
                      {opsiDipilih.includes(opsi) && (
                        <svg className="w-2.5 h-2.5 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <span className="text-xs text-slate-600 font-medium leading-tight">{opsi}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Action Button */}
          {hasVarian ? (
            <button
              className={`w-full py-2.5 rounded-2xl text-xs md:text-sm font-extrabold tracking-wide transition-all shadow-sm flex items-center justify-center gap-1.5 ${
                tidakBisaTambah
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                  : "bg-yellow-400 text-slate-900 hover:bg-yellow-500 active:scale-95 border border-yellow-400"
              }`}
              onClick={handleTambahKlik}
              disabled={tidakBisaTambah}
            >
              <Layers className="w-4 h-4" />
              {stokHabis ? "Stok Habis" : totalItemMenuIni > 0 ? `Pilih Varian (${totalItemMenuIni})` : "+ Pilih Varian"}
            </button>
          ) : (
            totalItemMenuIni === 0 ? (
              <button
                className={`w-full py-2.5 rounded-2xl text-xs md:text-sm font-extrabold tracking-wide transition-all shadow-sm ${
                  tidakBisaTambah
                    ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                    : "bg-yellow-400 text-slate-900 hover:bg-yellow-500 active:scale-95 border border-yellow-400"
                }`}
                onClick={handleTambahKlik}
                disabled={tidakBisaTambah}
              >
                {stokHabis ? "Habis" : "+ Tambah"}
              </button>
            ) : (
              <div className="flex items-center justify-between bg-yellow-50/80 border border-yellow-200 rounded-2xl px-2 py-1 shadow-xs">
                <button
                  className="w-7 h-7 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-center text-slate-700 hover:bg-slate-100 active:scale-95 transition-all"
                  onClick={() => onKurang(menu.id, opsiDipilih)}
                >
                  <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
                <span className="font-black text-sm text-slate-900">{totalItemMenuIni}</span>
                <button
                  className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all active:scale-95 ${
                    tidakBisaTambah
                      ? "bg-slate-100 text-slate-300 cursor-not-allowed"
                      : "bg-yellow-400 text-slate-900 shadow-xs hover:bg-yellow-500"
                  }`}
                  onClick={handleTambahKlik}
                  disabled={tidakBisaTambah}
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              </div>
            )
          )}
        </div>
      </div>

      {hasVarian && (
        <VarianDialog
          open={showVarianModal}
          menu={menu}
          existingCartQty={totalItemMenuIni}
          onSimpan={handleSimpanVarian}
          onCancel={() => setShowVarianModal(false)}
        />
      )}
    </>
  );
}
