"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Pesanan, StatusPesanan } from "@/types";
import TabelPesanan from "@/components/isi/TabelPesanan";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { LogOut, Download } from "lucide-react";
import { logoutPenjual } from "@/lib/auth";
import * as XLSX from "xlsx";

export default function PesananPage() {
  const router = useRouter();
  const [pesanan, setPesanan] = useState<Pesanan[]>([]);
  const [filter, setFilter] = useState<StatusPesanan | "semua">("semua");

 useEffect(() => {
  async function fetchPesanan() {
    const { data } = await supabase
      .from("pesanan")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setPesanan(data);
  }
  fetchPesanan();

    // Realtime subscription
    const channel = supabase
      .channel("pesanan-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "pesanan" }, (payload) => {
        if (payload.eventType === "INSERT") {
          setPesanan((prev) => [payload.new as Pesanan, ...prev]);
          toast("🔔 Pesanan baru masuk!", { description: `Dari: ${(payload.new as Pesanan).nama_pelanggan}` });
        }
        if (payload.eventType === "UPDATE") {
          setPesanan((prev) =>
            prev.map((p) => (p.id === payload.new.id ? (payload.new as Pesanan) : p))
          );
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);


  async function updateStatus(id: string, status: StatusPesanan) {
    const { error } = await supabase.from("pesanan").update({ status }).eq("id", id);
    if (error) toast.error("Gagal update status!");
    else toast.success("Status diperbarui!");
  }

  function handleLogout() {
    logoutPenjual();
    router.push("/pesanan/login");
  }

  function exportExcel() {
    const data = pesananFiltered.map((p) => ({
      Waktu: new Date(p.created_at).toLocaleString("id-ID"),
      Nama: p.nama_pelanggan,
      Kelas: p.kelas,
      Menu: p.items.map((i) => `${i.menu.nama} x${i.jumlah}`).join(", "),
      Total: p.total_harga,
      Status: p.status,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Pesanan");
    XLSX.writeFile(wb, `pesanan-${new Date().toLocaleDateString("id-ID")}.xlsx`);
  }

  const pesananFiltered = filter === "semua" ? pesanan : pesanan.filter((p) => p.status === filter);
  const totalPendapatan = pesanan.filter((p) => p.status === "selesai").reduce((acc, p) => acc + p.total_harga, 0);
  const pesananBaru = pesanan.filter((p) => p.status === "baru").length;

  return (
    <main className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background border-b px-4 py-3 flex items-center justify-between">
        <h1 className="font-bold text-lg">📋 Pesanan Masuk</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportExcel}>
            <Download className="w-4 h-4 mr-1" /> Export
          </Button>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-4 space-y-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Pesanan Baru</p>
            <p className="text-2xl font-bold text-destructive">{pesananBaru}</p>
          </div>
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Total Pesanan</p>
            <p className="text-2xl font-bold">{pesanan.length}</p>
          </div>
          <div className="rounded-lg border p-3 col-span-2 sm:col-span-1">
            <p className="text-xs text-muted-foreground">Pendapatan Hari Ini</p>
            <p className="text-lg font-bold">Rp {totalPendapatan.toLocaleString("id-ID")}</p>
          </div>
        </div>

        {/* Filter Status */}
        <div className="flex gap-2 overflow-x-auto">
          {(["semua", "baru", "diproses", "selesai"] as const).map((s) => (
            <Badge
              key={s}
              variant={filter === s ? "default" : "outline"}
              className="cursor-pointer capitalize"
              onClick={() => setFilter(s)}
            >
              {s}
            </Badge>
          ))}
        </div>

        <TabelPesanan pesanan={pesananFiltered} onStatusChange={updateStatus} />
      </div>
    </main>
  );
}