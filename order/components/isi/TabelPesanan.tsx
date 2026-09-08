"use client";

import { useState } from "react";
import { Pesanan, StatusPesanan } from "@/types";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trash2, MessageSquare, Clock, User, GraduationCap } from "lucide-react";
import { formatOpsiLabel, formatVarianLabel } from "@/lib/utils";
import StatusBadge from "./StatusBadge";

type Props = {
  pesanan: Pesanan[];
  onStatusChange: (id: string, status: StatusPesanan) => void;
  onHapus: (id: string) => void;
};

function formatWaktu(dateStr: string): string {
  const date = new Date(dateStr);
  const tanggal = date.toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const jam = date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${tanggal} · ${jam}`;
}

function formatPesanWA(p: Pesanan): string {
  const menuList = p.items.map((i) => {
    const varian = i.varian_dipilih?.length ? ` [${formatVarianLabel(i.varian_dipilih)}]` : "";
    const opsi = i.opsi_dipilih?.length ? ` (${formatOpsiLabel(i.opsi_dipilih)})` : "";
    return `• ${i.menu.nama}${varian}${opsi} x${i.jumlah}`;
  }).join("\n");
  const total = `Rp ${p.total_harga.toLocaleString("id-ID")}`;
  return encodeURIComponent(
    `Halo ${p.nama_pelanggan}! 👋\n\n` +
    `Pesananmu di *Dapur Trilogii* sudah kami terima:\n${menuList}\n\n` +
    (p.request?.trim() ? `Catatan: ${p.request}\n\n` : "") +
    `Total: *${total}*\n\n` +
    `Pesananmu sedang kami siapkan dan akan segera diantar ke kelas/tempatmu! 🚀🍽️\n` +
    `Terima kasih sudah memesan! 😊`
  );
}

export default function TabelPesanan({ pesanan, onStatusChange, onHapus }: Props) {
  const [konfirmasiId, setKonfirmasiId] = useState<string | null>(null);

  if (pesanan.length === 0) {
    return (
      <div className="text-center py-16 bg-white/80 backdrop-blur rounded-3xl border border-yellow-200">
        <p className="text-5xl mb-3 animate-bounce">🍳</p>
        <p className="text-slate-500 text-sm font-semibold">Belum ada pesanan masuk</p>
      </div>
    );
  }

  return (
    <>
      {/* ── MODE MOBILE: Vertikal Cards (Tampil di HP tanpa scroll samping) ── */}
      <div className="block md:hidden space-y-3.5">
        {pesanan.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-3xl border border-yellow-200 p-4 shadow-xs space-y-3 relative overflow-hidden"
          >
            {/* Top Bar: Nama, Kelas & Waktu */}
            <div className="flex items-start justify-between gap-2 border-b border-yellow-100 pb-2.5">
              <div>
                <div className="flex items-center gap-1.5">
                  <User className="w-4 h-4 text-yellow-600 shrink-0" />
                  <h3 className="font-black text-slate-900 text-base">{p.nama_pelanggan}</h3>
                  {p.nomor_wa && (
                    <a
                      href={`https://wa.me/62${p.nomor_wa.replace(/^0/, "")}?text=${formatPesanWA(p)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs px-2 py-0.5 rounded-full border border-emerald-200 font-bold ml-1 active:scale-95 transition-all"
                    >
                      <MessageSquare className="w-3 h-3 fill-emerald-600 stroke-none" /> WA
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                  <span className="bg-yellow-100 text-yellow-900 font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1">
                    <GraduationCap className="w-3 h-3 text-yellow-700" /> {p.kelas}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {formatWaktu(p.created_at)}
                  </span>
                </div>
              </div>

              <button
                className="w-8 h-8 rounded-xl bg-rose-50 text-rose-500 border border-rose-100 flex items-center justify-center shrink-0 hover:bg-rose-100 active:scale-95"
                onClick={() => setKonfirmasiId(p.id)}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Menu Items List */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Daftar Menu:</p>
              <div className="bg-yellow-50/50 rounded-2xl p-3 border border-yellow-100/80 space-y-2">
                {p.items.map((item, i) => (
                  <div key={i} className="text-xs text-slate-800">
                    <div className="flex justify-between font-bold">
                      <span>{item.menu.nama}</span>
                      <span className="text-yellow-700 font-black">×{item.jumlah}</span>
                    </div>
                    {item.varian_dipilih && item.varian_dipilih.length > 0 && (
                      <p className="text-[11px] text-amber-700 font-bold mt-0.5">
                        👉 Varian: {formatVarianLabel(item.varian_dipilih)}
                      </p>
                    )}
                    {item.opsi_dipilih && item.opsi_dipilih.length > 0 && (
                      <p className="text-[11px] text-slate-500">
                        Req: {formatOpsiLabel(item.opsi_dipilih)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Catatan / Request */}
            {p.request?.trim() && (
              <div className="text-xs text-slate-700 bg-amber-50 border border-amber-200/60 rounded-xl p-2.5 leading-relaxed">
                <span className="font-bold text-amber-900">Catatan:</span> {p.request}
              </div>
            )}

            {/* Footer Kartu: Total Harga & Status Selector */}
            <div className="flex items-center justify-between pt-2 border-t border-yellow-100">
              <div>
                <span className="text-[10px] text-slate-400 font-bold block uppercase">Total Harga</span>
                <span className="text-base font-black text-yellow-600">
                  Rp {p.total_harga.toLocaleString("id-ID")}
                </span>
              </div>

              <div className="w-36">
                <Select value={p.status} onValueChange={(val) => onStatusChange(p.id, val as StatusPesanan)}>
                  <SelectTrigger className="w-full h-9 border-yellow-300 rounded-xl bg-white font-bold text-xs focus:ring-yellow-400">
                    <SelectValue><StatusBadge status={p.status} /></SelectValue>
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-yellow-200">
                    <SelectItem value="baru">🔴 Baru</SelectItem>
                    <SelectItem value="diproses">🟡 Diproses</SelectItem>
                    <SelectItem value="selesai">🟢 Selesai</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── MODE DESKTOP: Tabel Lengkap (Tampil di Laptop/Tablet) ── */}
      <div className="hidden md:block rounded-3xl border border-yellow-200 overflow-hidden shadow-xs bg-white">
        <Table>
          <TableHeader>
            <TableRow className="bg-yellow-50/80 border-b border-yellow-200">
              <TableHead className="text-xs font-black text-slate-700 uppercase tracking-wider">Waktu</TableHead>
              <TableHead className="text-xs font-black text-slate-700 uppercase tracking-wider">Nama & WA</TableHead>
              <TableHead className="text-xs font-black text-slate-700 uppercase tracking-wider">Kelas</TableHead>
              <TableHead className="text-xs font-black text-slate-700 uppercase tracking-wider">Menu & Varian</TableHead>
              <TableHead className="text-xs font-black text-slate-700 uppercase tracking-wider">Catatan</TableHead>
              <TableHead className="text-xs font-black text-slate-700 uppercase tracking-wider">Total</TableHead>
              <TableHead className="text-xs font-black text-slate-700 uppercase tracking-wider">Status</TableHead>
              <TableHead className="text-xs font-black text-slate-700 uppercase tracking-wider">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pesanan.map((p) => (
              <TableRow key={p.id} className="hover:bg-yellow-50/40 transition-colors border-b border-slate-100">
                <TableCell className="text-xs text-slate-400 whitespace-nowrap font-medium">
                  {formatWaktu(p.created_at)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-slate-900 whitespace-nowrap">{p.nama_pelanggan}</span>
                    {p.nomor_wa && (
                      <a
                        href={`https://wa.me/62${p.nomor_wa.replace(/^0/, "")}?text=${formatPesanWA(p)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Chat WA ${p.nomor_wa}`}
                        className="shrink-0"
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-emerald-500 hover:fill-emerald-600 transition-colors" xmlns="http://www.w3.org/2000/svg">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                        </svg>
                      </a>
                    )}
                  </div>
                </TableCell>

                <TableCell className="font-extrabold text-slate-800">{p.kelas}</TableCell>
                <TableCell>
                  <ul className="text-xs space-y-1">
                    {p.items.map((item, i) => (
                      <li key={i} className="text-slate-800 font-medium">
                        <span className="font-bold">{item.menu.nama}</span> <span className="text-yellow-600 font-black">×{item.jumlah}</span>
                        {item.varian_dipilih && item.varian_dipilih.length > 0 && (
                          <span className="text-amber-700 font-bold block text-[11px]">{formatVarianLabel(item.varian_dipilih)}</span>
                        )}
                        {(item.opsi_dipilih?.length ?? 0) > 0 && (
                          <span className="text-slate-400 text-[11px] block">{formatOpsiLabel(item.opsi_dipilih)}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </TableCell>
                <TableCell className="text-xs text-slate-600 max-w-[180px]">
                  {p.request?.trim() ? p.request : <span className="text-slate-300">—</span>}
                </TableCell>
                <TableCell className="font-black text-yellow-600 whitespace-nowrap">
                  Rp {p.total_harga.toLocaleString("id-ID")}
                </TableCell>
                <TableCell>
                  <Select value={p.status} onValueChange={(val) => onStatusChange(p.id, val as StatusPesanan)}>
                    <SelectTrigger className="w-32 h-8 border-yellow-300 focus:ring-yellow-400 font-bold">
                      <SelectValue><StatusBadge status={p.status} /></SelectValue>
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-yellow-200">
                      <SelectItem value="baru">🔴 Baru</SelectItem>
                      <SelectItem value="diproses">🟡 Diproses</SelectItem>
                      <SelectItem value="selesai">🟢 Selesai</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <button
                    className="w-8 h-8 rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-100 flex items-center justify-center transition-all"
                    onClick={() => setKonfirmasiId(p.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Dialog Konfirmasi Hapus */}
      <Dialog open={!!konfirmasiId} onOpenChange={() => setKonfirmasiId(null)}>
        <DialogContent className="rounded-3xl border border-yellow-200 bg-white">
          <DialogHeader>
            <DialogTitle className="text-slate-900 font-black">Hapus Pesanan?</DialogTitle>
            <DialogDescription className="text-slate-500 text-xs">
              Pesanan ini akan dihapus permanen dan tidak bisa dikembalikan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" className="rounded-2xl font-bold border-slate-200" onClick={() => setKonfirmasiId(null)}>Batal</Button>
            <Button
              variant="destructive"
              className="rounded-2xl font-black"
              onClick={() => { if (konfirmasiId) onHapus(konfirmasiId); setKonfirmasiId(null); }}
            >
              Hapus Pesanan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}