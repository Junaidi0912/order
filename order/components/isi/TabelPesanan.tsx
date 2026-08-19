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
import { Trash2 } from "lucide-react";
import { formatOpsiLabel } from "@/lib/utils";
import StatusBadge from "./StatusBadge";

type Props = {
  pesanan: Pesanan[];
  onStatusChange: (id: string, status: StatusPesanan) => void;
  onHapus: (id: string) => void;
};

function formatWaktu(dateStr: string): string {
  const date = new Date(dateStr);
  const tanggal = date.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const jam = date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${tanggal} · ${jam}`;
}

function formatPesanWA(p: Pesanan): string {
  const menuList = p.items.map((i) => {
    const opsi = i.opsi_dipilih?.length ? ` (${formatOpsiLabel(i.opsi_dipilih)})` : "";
    return `• ${i.menu.nama}${opsi} x${i.jumlah}`;
  }).join("\n");
  const total = `Rp ${p.total_harga.toLocaleString("id-ID")}`;
  return encodeURIComponent(
    `Halo ${p.nama_pelanggan}! 👋\n\n` +
    `Pesananmu sudah kami terima:\n${menuList}\n\n` +
    (p.request?.trim() ? `Request: ${p.request}\n\n` : "") +
    `Total: *${total}*\n\n` +
    `Pesananmu sedang kami siapkan dan akan segera diantar ke tempatmu! 🚀🍽️\n` +
    `Terima kasih sudah memesan ya! 😊`
  );
}

export default function TabelPesanan({ pesanan, onStatusChange, onHapus }: Props) {
  const [konfirmasiId, setKonfirmasiId] = useState<string | null>(null);

  if (pesanan.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-4xl mb-3">📋</p>
        <p className="text-gray-400 text-sm">Belum ada pesanan masuk</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-2xl border border-gray-100 overflow-x-auto shadow-sm bg-white">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50 border-b border-gray-100">
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Waktu</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Nama</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Kelas</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Menu</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Request</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Total</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pesanan.map((p) => (
              <TableRow key={p.id} className="hover:bg-sky-50/30 transition-colors border-b border-slate-50">
                {/* Waktu — tanggal + jam lengkap */}
                <TableCell className="text-xs text-slate-400 whitespace-nowrap">
                  {formatWaktu(p.created_at)}
                </TableCell>

                {/* Nama + ikon WA */}
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-800 whitespace-nowrap">{p.nama_pelanggan}</span>
                    {p.nomor_wa && (
                      <a
                        href={`https://wa.me/62${p.nomor_wa.replace(/^0/, "")}?text=${formatPesanWA(p)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Chat WA ${p.nomor_wa}`}
                        className="shrink-0"
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-green-500 hover:fill-green-600 transition-colors" xmlns="http://www.w3.org/2000/svg">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                        </svg>
                      </a>
                    )}
                  </div>
                </TableCell>

                <TableCell className="text-slate-650">{p.kelas}</TableCell>
                <TableCell>
                  <ul className="text-sm space-y-0.5">
                    {p.items.map((item, i) => (
                      <li key={i} className="text-slate-650">
                        {item.menu.nama} <span className="text-sky-600 font-bold">×{item.jumlah}</span>
                        {(item.opsi_dipilih?.length ?? 0) > 0 && (
                          <span className="text-slate-400 text-xs block">{formatOpsiLabel(item.opsi_dipilih)}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                  {p.request?.trim() ? (
                    <p className="mt-1.5 text-xs text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-2 py-1.5 leading-snug">
                      <span className="font-semibold">Request:</span> {p.request}
                    </p>
                  ) : null}
                </TableCell>
                <TableCell className="text-xs text-slate-600 max-w-[200px] align-top">
                  {p.request?.trim() ? (
                    <span className="block whitespace-pre-wrap leading-snug">{p.request}</span>
                  ) : (
                    <span className="text-slate-300">—</span>
                  )}
                </TableCell>
                <TableCell className="font-bold text-sky-700 whitespace-nowrap">
                  Rp {p.total_harga.toLocaleString("id-ID")}
                </TableCell>
                <TableCell>
                  <Select value={p.status} onValueChange={(val) => onStatusChange(p.id, val as StatusPesanan)}>
                    <SelectTrigger className="w-32 h-8 border-slate-200 focus:ring-sky-400">
                      <SelectValue><StatusBadge status={p.status} /></SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="baru">Baru</SelectItem>
                      <SelectItem value="diproses">Diproses</SelectItem>
                      <SelectItem value="selesai">Selesai</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <button
                    className="w-8 h-8 rounded-lg bg-red-50 text-red-400 hover:bg-red-100 flex items-center justify-center transition-all"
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
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-primary font-bold">Hapus Pesanan?</DialogTitle>
            <DialogDescription>
              Pesanan ini akan dihapus permanen dan tidak bisa dikembalikan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="rounded-xl" onClick={() => setKonfirmasiId(null)}>Batal</Button>
            <Button
              variant="destructive"
              className="rounded-xl"
              onClick={() => { if (konfirmasiId) onHapus(konfirmasiId); setKonfirmasiId(null); }}
            >
              Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}