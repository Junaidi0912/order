"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Pesanan, StatusPesanan } from "@/types";
import TabelPesanan from "@/components/isi/TabelPesanan";
import { toast } from "sonner";
import { LogOut, Download, TrendingUp, ShoppingBag, Clock, UtensilsCrossed } from "lucide-react";
import { logoutPenjual } from "@/lib/auth";
import { formatOpsiLabel, formatVarianLabel } from "@/lib/utils";
import * as XLSX from "xlsx";

const NAMA_EVENT = "Dapur Trilogii";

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
            description: `${(payload.new as Pesanan).nama_pelanggan}${(payload.new as Pesanan).request ? ` · ${(payload.new as Pesanan).request}` : ""}`,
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
      Menu: p.items.map((i) => {
        const varian = i.varian_dipilih?.length ? ` [${formatVarianLabel(i.varian_dipilih)}]` : "";
        const opsi = i.opsi_dipilih?.length ? ` (${formatOpsiLabel(i.opsi_dipilih)})` : "";
        return `${i.menu.nama}${varian}${opsi} x${i.jumlah}`;
      }).join(", "),
      Catatan: p.request || "",
      Total: p.total_harga,
      Status: p.status,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Pesanan");
    XLSX.writeFile(wb, `pesanan-trilogii-${new Date().toLocaleDateString("id-ID")}.xlsx`);
  }

  const pesananFiltered = filter === "semua"
    ? pesanan
    : pesanan.filter((p) => p.status === filter);

  const totalPendapatan = pesanan
    .filter((p) => p.status === "selesai")
    .reduce((acc, p) => acc + p.total_harga, 0);

  const pesananBaru = pesanan.filter((p) => p.status === "baru").length;

  const filterOptions = [
    { val: "semua", label: "✨ Semua" },
    { val: "baru", label: "🔴 Baru" },
    { val: "diproses", label: "🟡 Diproses" },
    { val: "selesai", label: "🟢 Selesai" },
  ] as const;

  return (
    <main className="min-h-screen dot-pattern pb-12">
      {/* Header Dapur Trilogii */}
      <header className="trilogii-gradient text-slate-900 px-4 pt-6 pb-5 relative overflow-hidden shadow-md border-b border-yellow-300">
        <div className="max-w-5xl mx-auto flex items-center justify-between relative">
          <div>
            <p className="text-slate-800 text-xs uppercase tracking-widest font-black">{NAMA_EVENT}</p>
            <h1 className="text-xl font-black mt-0.5 tracking-tight flex items-center gap-2 text-slate-900">
              <UtensilsCrossed className="w-5 h-5 text-slate-900" /> Pesanan Masuk
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={exportExcel}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-yellow-400 rounded-xl text-xs md:text-sm font-bold hover:bg-slate-800 transition-all shadow-xs"
            >
              <Download className="w-4 h-4" /> Export Excel
            </button>
            <button
              onClick={handleLogout}
              className="p-2.5 bg-slate-900 text-yellow-400 rounded-xl hover:bg-slate-800 transition-all shadow-xs"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-5 space-y-5">
        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              icon: <Clock className="w-5 h-5 text-rose-500 animate-pulse" />,
              label: "Pesanan Baru",
              val: pesananBaru,
              color: "text-rose-500",
              isText: false,
            },
            {
              icon: <ShoppingBag className="w-5 h-5 text-yellow-600" />,
              label: "Total Pesanan",
              val: pesanan.length,
              color: "text-slate-900",
              isText: false,
            },
            {
              icon: <TrendingUp className="w-5 h-5 text-emerald-600" />,
              label: "Pendapatan",
              val: `Rp ${totalPendapatan.toLocaleString("id-ID")}`,
              color: "text-emerald-700",
              isText: true,
            },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-3xl border border-yellow-200 p-3.5 shadow-xs">
              <div className="flex items-center gap-1.5 mb-1">
                {s.icon}
                <p className="text-xs text-slate-500 font-bold">{s.label}</p>
              </div>
              <p className={`font-black ${s.isText ? "text-sm md:text-base" : "text-2xl"} ${s.color}`}>
                {s.val}
              </p>
            </div>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {filterOptions.map((f) => (
            <button
              key={f.val}
              onClick={() => setFilter(f.val)}
              className={`px-4 py-2 rounded-2xl text-xs md:text-sm font-black tracking-wide whitespace-nowrap transition-all ${
                filter === f.val
                  ? "bg-slate-900 text-yellow-400 shadow-sm border border-slate-900"
                  : "bg-white text-slate-700 border border-yellow-200 hover:bg-yellow-50 shadow-xs"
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