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
import StatusBadge from "./StatusBadge";

type Props = {
  pesanan: Pesanan[];
  onStatusChange: (id: string, status: StatusPesanan) => void;
  onHapus: (id: string) => void;
};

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
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide">No. WA</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Tempat</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Menu</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Total</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pesanan.map((p) => (
              <TableRow key={p.id} className="hover:bg-blue-50/30 transition-colors border-b border-gray-50">
                <TableCell className="text-xs text-gray-400 whitespace-nowrap">
                  {new Date(p.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                </TableCell>
                <TableCell className="font-semibold text-gray-800">{p.nama_pelanggan}</TableCell>
                <TableCell className="text-gray-600">{p.kelas}</TableCell>
                <TableCell className="text-gray-600">{p.nomor_wa}</TableCell>
                <TableCell className="text-gray-600">{p.tempat_pengantaran}</TableCell>
                <TableCell>
                  <ul className="text-sm space-y-0.5">
                    {p.items.map((item, i) => (
                      <li key={i} className="text-gray-600">
                        {item.menu.nama} <span className="text-blue-500 font-medium">×{item.jumlah}</span>
                      </li>
                    ))}
                  </ul>
                </TableCell>
                <TableCell className="font-bold text-blue-600 whitespace-nowrap">
                  Rp {p.total_harga.toLocaleString("id-ID")}
                </TableCell>
                <TableCell>
                  <Select value={p.status} onValueChange={(val) => onStatusChange(p.id, val as StatusPesanan)}>
                    <SelectTrigger className="w-32 h-8 border-gray-200">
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

      <Dialog open={!!konfirmasiId} onOpenChange={() => setKonfirmasiId(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-[#1a2744]">Hapus Pesanan?</DialogTitle>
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