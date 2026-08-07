"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Menu, ItemKeranjang } from "@/types";
import MenuCard from "@/components/isi/MenuCard";
import KonfirmasiOrder from "@/components/isi/KonfirmasiOrder";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { toast } from "sonner";
import { Search, ArrowRight, ShoppingCart, Minus, Plus, Trash2 } from "lucide-react";

// ── Ganti sesuai kebutuhan ──
const NAMA_EVENT = "Bisnis Day 2026";
const NAMA_SEKOLAH = "SMK Negeri 1";

// ── Tambah/hapus kelas di sini ──
const DAFTAR_KELAS = [
  "X 1",
  "X 2",
  "X 3",
  "X 4",
  "X 5",
  "X 6",
  "X 7",
  "X 8",
  "X 9",
  "XI MIPA 1",
  "XI MIPA 2",
  "XI MIPA 3",
  "XI MIPA 4",
  "XI MIPA 5",
  "XI IPS 1",
  "XI IPS 2",
  "XI IPS 3",
  "XI IPS 4",
  "XII MIPA 1",
  "XII MIPA 2",
  "XII MIPA 3",
  "XII MIPA 4",
  "XII MIPA 5",
  "XII IPS 1",
  "XII IPS 2",
  "XII IPS 3",
  "XII IPS 4",
];
// ────────────────────────────────

export default function OrderPage() {
  const [menuList, setMenuList] = useState<Menu[]>([]);
  const [keranjang, setKeranjang] = useState<ItemKeranjang[]>([]);
  const [nama, setNama] = useState("");
  const [kelas, setKelas] = useState("");
  const [nomorWa, setNomorWa] = useState("");
  const [search, setSearch] = useState("");
  const [jenisAktif, setJenisAktif] = useState("Semua");
  const [showForm, setShowForm] = useState(false);
  const [showKonfirmasi, setShowKonfirmasi] = useState(false);
  const [sudahCek, setSudahCek] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
  async function fetchMenu() {
    const { data } = await supabase.from("menu").select("*").order("created_at");
    if (data) setMenuList(data);
  }
  fetchMenu();
}, []);

  async function fetchMenu() {
    const { data } = await supabase
      .from("menu")
      .select("*")
      .eq("tersedia", true)
      .order("created_at");
    if (data) setMenuList(data);
  }

  const totalItem = keranjang.reduce((acc, i) => acc + i.jumlah, 0);
  const totalHarga = keranjang.reduce((acc, i) => acc + i.menu.harga * i.jumlah, 0);

  const menuFiltered = menuList.filter((m) => {
    const cocokJenis = jenisAktif === "Semua" || m.jenis === jenisAktif;
    const cocokSearch = m.nama.toLowerCase().includes(search.toLowerCase());
    return cocokJenis && cocokSearch;
  });

  function tambah(menu: Menu) {
    setKeranjang((prev) => {
      const ex = prev.find((k) => k.menu.id === menu.id);
      if (ex) return prev.map((k) => k.menu.id === menu.id ? { ...k, jumlah: k.jumlah + 1 } : k);
      return [...prev, { menu, jumlah: 1 }];
    });
  }

  function kurangi(menuId: string) {
    setKeranjang((prev) => {
      const ex = prev.find((k) => k.menu.id === menuId);
      if (ex?.jumlah === 1) return prev.filter((k) => k.menu.id !== menuId);
      return prev.map((k) => k.menu.id === menuId ? { ...k, jumlah: k.jumlah - 1 } : k);
    });
  }

  function hapus(menuId: string) {
    setKeranjang((prev) => prev.filter((k) => k.menu.id !== menuId));
  }

  function handleLanjut() {
    if (keranjang.length === 0) { toast.error("Pilih menu dulu!"); return; }
    setSudahCek(false);
    setShowForm(true);
  }

  function handleCheckout() {
    if (!nama.trim() || !kelas || !nomorWa.trim()) {
      toast.error("Semua field wajib diisi!"); return;
    }
    if (!sudahCek) {
      toast.error("Centang konfirmasi pesanan dulu!"); return;
    }
    setShowForm(false);
    setShowKonfirmasi(true);
  }

  async function handleKonfirmasi() {
    setLoading(true);

    const { error } = await supabase.from("pesanan").insert({
      nama_pelanggan: nama,
      kelas,
      nomor_wa: nomorWa,
      tempat_pengantaran: "",
      items: keranjang,
      total_harga: totalHarga,
      status: "baru",
    });

    if (error) {
      toast.error("Gagal mengirim pesanan!");
      setLoading(false);
      return;
    }

    for (const item of keranjang) {
      await supabase.rpc("kurangi_stok", { menu_id: item.menu.id, jumlah: item.jumlah });
    }

    await fetchMenu();

    setLoading(false);
    toast.success("Pesanan berhasil dikirim! 🎉");
    setKeranjang([]);
    setNama("");
    setKelas("");
    setNomorWa("");
    setSudahCek(false);
    setShowKonfirmasi(false);
  }

  return (
    <main className="min-h-screen dot-pattern pb-28">
      {/* Header */}
      <header className="navy-gradient text-white px-4 pt-8 pb-6 relative overflow-hidden">
        <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/5 rounded-full" />
        <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-white/5 rounded-full" />

        <div className="relative max-w-2xl mx-auto">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-blue-300 text-xs font-medium uppercase tracking-widest mb-1">{NAMA_SEKOLAH}</p>
              <h1 className="text-2xl font-extrabold">{NAMA_EVENT}</h1>
              <p className="text-blue-200 text-sm mt-1">Pilih menu favoritmu 🍽️</p>
            </div>
            <button
              onClick={handleLanjut}
              className="relative p-3 bg-white/10 backdrop-blur rounded-xl border border-white/20 hover:bg-white/20 transition-all"
            >
              <ShoppingCart className="w-5 h-5 text-white" />
              {totalItem > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-blue-400 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {totalItem}
                </span>
              )}
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-300" />
            <input
              placeholder="Cari menu..."
              className="w-full bg-white/10 border border-white/20 text-white placeholder-blue-300 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:bg-white/20 transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        {/* Filter Jenis */}
        <div className="flex gap-2">
          {[
            { val: "Semua", label: "Semua" },
            { val: "makanan", label: "🍱 Makanan" },
            { val: "minuman", label: "🥤 Minuman" },
          ].map((j) => (
            <button
              key={j.val}
              onClick={() => setJenisAktif(j.val)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                jenisAktif === j.val
                  ? "bg-[#1a2744] text-white shadow-md"
                  : "bg-white text-gray-500 border border-gray-200 hover:border-gray-300"
              }`}
            >
              {j.label}
            </button>
          ))}
        </div>

        {/* Grid Menu */}
        {menuFiltered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🔍</p>
            <p className="text-gray-400 text-sm">Menu tidak ditemukan</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 fade-in">
            {menuFiltered.map((menu) => (
              <MenuCard
                key={menu.id}
                menu={menu}
                keranjang={keranjang}
                onTambah={tambah}
                onKurang={kurangi}
              />
            ))}
          </div>
        )}
      </div>

      {/* Floating Button */}
      {totalItem > 0 && (
        <button
          onClick={handleLanjut}
          className="float-btn fixed bottom-6 right-4 left-4 sm:left-auto sm:right-6 sm:w-auto z-50 flex items-center justify-between sm:justify-center gap-3 bg-[#1a2744] text-white px-6 py-4 rounded-2xl shadow-xl font-semibold text-sm active:scale-95 transition-transform"
        >
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4" />
            <span>{totalItem} item dipilih</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-blue-300">Rp {totalHarga.toLocaleString("id-ID")}</span>
            <div className="bg-blue-500 rounded-xl p-1">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </button>
      )}

      {/* Sheet Form */}
      <Sheet open={showForm} onOpenChange={setShowForm}>
        <SheetContent side="bottom" className="rounded-t-3xl max-h-[92vh] overflow-y-auto bg-white">
          <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-4" />
          <SheetHeader className="mb-4">
            <SheetTitle className="text-[#1a2744] font-bold">Data Pemesan</SheetTitle>
            <SheetDescription>Isi data diri kamu sebelum memesan</SheetDescription>
          </SheetHeader>

          {/* Ringkasan Keranjang */}
          <div className="bg-gray-50 rounded-2xl divide-y divide-gray-100 mb-5">
            {keranjang.map((item) => (
              <div key={item.menu.id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{item.menu.nama}</p>
                  <p className="text-xs text-gray-400">Rp {item.menu.harga.toLocaleString("id-ID")}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center" onClick={() => kurangi(item.menu.id)}>
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-sm font-bold w-5 text-center">{item.jumlah}</span>
                  <button className="w-7 h-7 rounded-lg bg-[#1a2744] text-white flex items-center justify-center" onClick={() => tambah(item.menu)}>
                    <Plus className="w-3 h-3" />
                  </button>
                  <button className="w-7 h-7 rounded-lg bg-red-50 text-red-400 flex items-center justify-center" onClick={() => hapus(item.menu.id)}>
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
            <div className="flex justify-between px-4 py-3 font-bold">
              <span className="text-gray-500 text-sm">Total</span>
              <span className="text-blue-600">Rp {totalHarga.toLocaleString("id-ID")}</span>
            </div>
          </div>

          {/* Form — max-w biar tidak terlalu lebar */}
          <div className="space-y-3 max-w-md mx-auto">
            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium text-sm">Nama</Label>
              <Input
                placeholder="Nama lengkap kamu"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="rounded-xl border-gray-200 focus:border-blue-400"
              />
            </div>

            {/* Dropdown Kelas */}
            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium text-sm">Kelas</Label>
              <select
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:border-blue-400 transition-all"
              >
                <option value="" disabled>Pilih kelas kamu</option>
                {DAFTAR_KELAS.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-gray-700 font-medium text-sm">Nomor WhatsApp</Label>
              <Input
                placeholder="Contoh: 08123456789"
                type="tel"
                value={nomorWa}
                onChange={(e) => setNomorWa(e.target.value)}
                className="rounded-xl border-gray-200 focus:border-blue-400"
              />
            </div>

            {/* Checkbox Konfirmasi */}
            <label className="flex items-start gap-3 cursor-pointer group mt-2">
              <div className="relative mt-0.5 shrink-0">
                <input
                  type="checkbox"
                  checked={sudahCek}
                  onChange={(e) => setSudahCek(e.target.checked)}
                  className="sr-only"
                />
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                  sudahCek ? "bg-[#1a2744] border-[#1a2744]" : "border-gray-300 group-hover:border-blue-400"
                }`}>
                  {sudahCek && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>
              <span className="text-sm text-gray-600 leading-snug">
                Saya sudah memastikan pesanan saya benar
              </span>
            </label>

            <button
              className={`w-full py-3.5 rounded-xl font-semibold transition-all mt-2 ${
                sudahCek
                  ? "bg-[#1a2744] text-white hover:bg-[#243357] active:scale-95"
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              }`}
              onClick={handleCheckout}
            >
              Lanjut ke Konfirmasi →
            </button>
          </div>
        </SheetContent>
      </Sheet>

      <KonfirmasiOrder
        open={showKonfirmasi}
        nama={nama}
        kelas={kelas}
        keranjang={keranjang}
        totalHarga={totalHarga}
        loading={loading}
        onConfirm={handleKonfirmasi}
        onCancel={() => setShowKonfirmasi(false)}
      />
    </main>
  );
}