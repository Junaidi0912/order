"use client";

import { Pesanan, StatusPesanan } from "@/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import StatusBadge from "./StatusBadge";

type Props = {
  pesanan: Pesanan[];
  onStatusChange: (id: string, status: StatusPesanan) => void;
};

export default function TabelPesanan({ pesanan, onStatusChange }: Props) {
  if (pesanan.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-10">
        Belum ada pesanan masuk
      </div>
    );
  }

  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Waktu</TableHead>
            <TableHead>Nama</TableHead>
            <TableHead>Kelas</TableHead>
            <TableHead>Menu</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pesanan.map((p) => (
            <TableRow key={p.id}>
              <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                {new Date(p.created_at).toLocaleTimeString("id-ID", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </TableCell>
              <TableCell className="font-medium">{p.nama_pelanggan}</TableCell>
              <TableCell>{p.kelas}</TableCell>
              <TableCell>
                <ul className="text-sm space-y-0.5">
                  {p.items.map((item, i) => (
                    <li key={i}>
                      {item.menu.nama} x{item.jumlah}
                    </li>
                  ))}
                </ul>
              </TableCell>
              <TableCell className="font-bold whitespace-nowrap">
                Rp {p.total_harga.toLocaleString("id-ID")}
              </TableCell>
              <TableCell>
                <Select
                  value={p.status}
                  onValueChange={(val) =>
                    onStatusChange(p.id, val as StatusPesanan)
                  }
                >
                  <SelectTrigger className="w-32 h-8">
                    <SelectValue>
                      <StatusBadge status={p.status} />
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="baru">Baru</SelectItem>
                    <SelectItem value="diproses">Diproses</SelectItem>
                    <SelectItem value="selesai">Selesai</SelectItem>
                  </SelectContent>
                </Select>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}