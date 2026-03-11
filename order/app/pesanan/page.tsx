"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Pesanan, StatusPesanan } from "@/types";
import TabelPesanan from "@/components/isi/TabelPesanan";
import { toast } from "sonner";
import { LogOut, Download, TrendingUp, ShoppingBag, Clock } from "lucide-react";
import { logoutPenjual } from "@/lib/auth";
import * as XLSX from "xlsx";

// ── Ganti sesuai kebutuhan ──
const NAMA_EVENT = "Bisnis Day 2026";
// ────────────────────────────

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

    const channel = supabase
      .channel("pesanan-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "pesanan" }, (payload) => {
        if (payload.eventType === "INSERT") {
          setPesanan((prev) => [payload.new as Pesanan, ...prev]);
          toast("🔔 Pesanan baru masuk!", {
            description: `Dari: ${(payload.new as Pesanan).nama_pelanggan}`,
          });
        }
        if (payload.eventType === "DELETE") {
          setPesanan((prev) => prev.filter((p) => p.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  async function updateStatus(id: string, status: StatusPesanan) {
    const { error } = await supabase.from("pesanan").update({ status }).eq("id", id);
    if (error) {
      toast.error("Gagal update status!");
    } else {
      // Langsung update state lokal tanpa perlu refresh
      setPesanan((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status } : p))
      );
      toast.success("Status diperbarui!");
    }
  }

  async function hapusPesanan(id: string) {
    const { error } = await supabase.from("pesanan").delete().eq("id", id);
    if (error) {
      toast.error("Gagal hapus pesanan!");
    } else {
      setPesanan((prev) => prev.filter((p) => p.id !== id));
      toast.success("Pesanan dihapus!");
    }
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
      "No. WA": p.nomor_wa,
      "Tempat Pengantaran": p.tempat_pengantaran,
      Menu: p.items.map((i) => `${i.menu.nama} x${i.jumlah}`).join(", "),
      Total: p.total_harga,
      Status: p.status,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Pesanan");
    XLSX.writeFile(wb, `pesanan-${new Date().toLocaleDateString("id-ID")}.xlsx`);
  }

  const pesananFiltered = filter === "semua"
    ? pesanan
    : pesanan.filter((p) => p.status === filter);

  const totalPendapatan = pesanan
    .filter((p) => p.status === "selesai")
    .reduce((acc, p) => acc + p.total_harga, 0);

  const pesananBaru = pesanan.filter((p) => p.status === "baru").length;

  const filterOptions = [
    { val: "semua", label: "Semua" },
    { val: "baru", label: "🔴 Baru" },
    { val: "diproses", label: "🟡 Diproses" },
    { val: "selesai", label: "🟢 Selesai" },
  ] as const;

  return (
    <main className="min-h-screen dot-pattern">
      {/* Header */}
      <header className="navy-gradient text-white px-4 pt-6 pb-5 relative overflow-hidden">
        <div className="absolute -top-6 -right-6 w-24 h-24 bg-white/5 rounded-full" />
        <div className="max-w-5xl mx-auto flex items-center justify-between relative">
          <div>
            <p className="text-blue-300 text-xs uppercase tracking-widest font-medium">{NAMA_EVENT}</p>
            <h1 className="text-xl font-bold mt-0.5">📋 Pesanan Masuk</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={exportExcel}
              className="flex items-center gap-1.5 px-3 py-2 bg-white/10 border border-white/20 rounded-xl text-sm font-medium hover:bg-white/20 transition-all"
            >
              <Download className="w-4 h-4" /> Export
            </button>
            <button
              onClick={handleLogout}
              className="p-2 bg-white/10 border border-white/20 rounded-xl hover:bg-white/20 transition-all"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-4 space-y-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              icon: <Clock className="w-5 h-5 text-red-500" />,
              label: "Pesanan Baru",
              val: pesananBaru,
              color: "text-red-500",
              isText: false,
            },
            {
              icon: <ShoppingBag className="w-5 h-5 text-blue-500" />,
              label: "Total Pesanan",
              val: pesanan.length,
              color: "text-[#1a2744]",
              isText: false,
            },
            {
              icon: <TrendingUp className="w-5 h-5 text-green-500" />,
              label: "Pendapatan",
              val: `Rp ${totalPendapatan.toLocaleString("id-ID")}`,
              color: "text-green-600",
              isText: true,
            },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-3 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                {s.icon}
                <p className="text-xs text-gray-400">{s.label}</p>
              </div>
              <p className={`font-bold ${s.isText ? "text-sm" : "text-2xl"} ${s.color}`}>
                {s.val}
              </p>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {filterOptions.map((f) => (
            <button
              key={f.val}
              onClick={() => setFilter(f.val)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                filter === f.val
                  ? "bg-[#1a2744] text-white shadow-md"
                  : "bg-white text-gray-500 border border-gray-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <TabelPesanan
          pesanan={pesananFiltered}
          onStatusChange={updateStatus}
          onHapus={hapusPesanan}
        />
      </div>
    </main>
  );
}