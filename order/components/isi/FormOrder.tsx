"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  nama: string;
  kelas: string;
  nomorWa: string;
  tempatPengantaran: string;
  onNamaChange: (val: string) => void;
  onKelasChange: (val: string) => void;
  onNomorWaChange: (val: string) => void;
  onTempatPengantaranChange: (val: string) => void;
};

export default function FormOrder({
  nama,
  kelas,
  tempatPengantaran,
  onNamaChange,
  onKelasChange,
  onTempatPengantaranChange,
}: Props) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="nama">Nama</Label>
        <Input
          id="nama"
          placeholder="Masukkan nama kamu"
          value={nama}
          onChange={(e) => onNamaChange(e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="kelas">Kelas</Label>
        <Input
          id="kelas"
          placeholder="Contoh: XI MIPA 5"
          value={kelas}
          onChange={(e) => onKelasChange(e.target.value)}
        />
      </div>
      
      <div className="space-y-1.5">
        <Label htmlFor="tempat">Tempat Pengantaran</Label>
        <Input
          id="tempat"
          placeholder="Contoh: Kelas XI MIPA 5"
          value={tempatPengantaran}
          onChange={(e) => onTempatPengantaranChange(e.target.value)}
        />
      </div>
    </div>
  );
}