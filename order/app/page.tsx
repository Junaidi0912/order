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
const NAMA_EVENT = "Mifive Kitchen";

// ─ Tambah/hapus kelas di sini ──
const DAFTAR_KELAS = [
  "GTK",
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
  const [request, setRequest] = useState(""); // ✅ State untuk request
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
      request: request || "", // ✅ Simpan request ke database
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
    setRequest(""); // ✅ Reset request
    setSudahCek(false);
    setShowKonfirmasi(false);
  }

  return (
    <main className="min-h-screen dot-pattern pb-28">
      {/* Header */}
      <header className="ocean-gradient text-white px-4 pt-8 pb-7 relative overflow-hidden shadow-xl border-b border-sky-950">
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-sky-400/20 rounded-full blur-xl animate-pulse" />
        <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-teal-400/20 rounded-full blur-xl" />

        <div className="relative max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <span className="text-3xl"></span>
              <div>
                <h1 className="text-2xl md:text-3xl font-black tracking-tight bg-gradient-to-r from-white to-sky-100 bg-clip-text text-transparent">{NAMA_EVENT}</h1>
                <p className="text-sky-200 text-xs md:text-sm font-medium tracking-wide mt-0.5">Premium Coastline Kitchen & Taste 🍽️</p>
              </div>
            </div>
            <button
              onClick={handleLanjut}
              className="relative p-3 bg-white/10 hover:bg-white/20 active:scale-95 backdrop-blur rounded-2xl border border-white/20 transition-all shadow-md"
            >
              <ShoppingCart className="w-5 h-5 text-white" />
              {totalItem > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#e11d48] text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center animate-bounce">
                  {totalItem}
                </span>
              )}
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-sky-200/70" />
            <input
              placeholder="Cari hidangan lezat atau minuman segar..."
              className="w-full bg-white/10 border border-white/20 text-white placeholder-sky-200/60 rounded-2xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white/15 transition-all shadow-inner"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        {/* Filter Jenis */}
        <div className="flex gap-2">
          {[
            { val: "Semua", label: "🌊 Semua Menu" },
            { val: "makanan", label: "🍱 Makanan" },
            { val: "minuman", label: " Minuman" },
          ].map((j) => (
            <button
              key={j.val}
              onClick={() => setJenisAktif(j.val)}
              className={`px-4 py-2 rounded-2xl text-xs md:text-sm font-bold tracking-wide transition-all ${
                jenisAktif === j.val
                  ? "bg-primary text-primary-foreground shadow-md shadow-sky-950/20 border border-transparent"
                  : "bg-white text-sky-900 border border-slate-200 hover:border-slate-300 shadow-sm"
              }`}
            >
              {j.label}
            </button>
          ))}
        </div>

        {/* Grid Menu */}
        {menuFiltered.length === 0 ? (
          <div className="text-center py-16 bg-white/80 backdrop-blur rounded-3xl border border-slate-100 shadow-sm">
            <p className="text-5xl mb-4 animate-bounce">🐠</p>
            <p className="text-slate-400 text-sm font-medium">Menu sedang kosong atau tidak ditemukan</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4.5 fade-in">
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
          className="float-btn fixed bottom-6 right-4 left-4 sm:left-auto sm:right-6 sm:w-auto z-50 flex items-center justify-between sm:justify-center gap-4 bg-primary text-primary-foreground px-6 py-4.5 rounded-2xl shadow-xl shadow-sky-900/30 border border-sky-900 font-bold text-sm active:scale-95 transition-transform"
        >
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            <span>{totalItem} Pilihan</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sky-200 font-extrabold text-base">Rp {totalHarga.toLocaleString("id-ID")}</span>
            <div className="bg-sky-500 rounded-xl p-1">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </button>
      )}

      {/* Sheet Form */}
      <Sheet open={showForm} onOpenChange={setShowForm}>
        <SheetContent side="bottom" className="rounded-t-3xl max-h-[92vh] overflow-y-auto bg-sky-50/95 backdrop-blur-md">
          <div className="w-12 h-1.5 bg-sky-200 rounded-full mx-auto mb-4" />
          <SheetHeader className="mb-4 text-center">
            <SheetTitle className="text-primary font-black text-xl flex items-center justify-center gap-2">🌊 Detail Pemesanan</SheetTitle>
            <SheetDescription className="text-slate-500 text-sm">Harap isi detail pesanan Anda di bawah ini</SheetDescription>
          </SheetHeader>

          {/* Ringkasan Keranjang */}
          <div className="bg-white rounded-2xl border border-sky-100 divide-y divide-sky-50 mb-5 shadow-sm max-w-md mx-auto">
            {keranjang.map((item) => (
              <div key={item.menu.id} className="flex items-center gap-3 px-4 py-3.5">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800 truncate">{item.menu.nama}</p>
                  <p className="text-xs text-sky-600 font-semibold">Rp {item.menu.harga.toLocaleString("id-ID")}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center font-bold" onClick={() => kurangi(item.menu.id)}>
                    <Minus className="w-3 h-3 text-slate-600" />
                  </button>
                  <span className="text-sm font-extrabold w-5 text-center text-slate-800">{item.jumlah}</span>
                  <button className="w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold" onClick={() => tambah(item.menu)}>
                    <Plus className="w-3 h-3" />
                  </button>
                  <button className="w-7 h-7 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center" onClick={() => hapus(item.menu.id)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            <div className="flex justify-between px-4 py-4 font-black text-slate-900 border-t border-sky-100 bg-sky-50/20 rounded-b-2xl">
              <span className="text-slate-500 text-sm">Total Pembayaran</span>
              <span className="text-sky-700">Rp {totalHarga.toLocaleString("id-ID")}</span>
            </div>
          </div>

          {/* Form — max-w biar tidak terlalu lebar */}
          <div className="space-y-4 max-w-md mx-auto pb-6">
            <div className="space-y-1.5">
              <Label className="text-slate-700 font-semibold text-sm">Nama Lengkap</Label>
              <Input
                placeholder="Nama lengkap kamu"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="rounded-xl border-slate-200 focus:border-sky-400 bg-white"
              />
            </div>

            {/* Dropdown Kelas */}
            <div className="space-y-1.5">
              <Label className="text-slate-700 font-semibold text-sm">Kelas / Bagian</Label>
              <select
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:border-sky-400 transition-all shadow-sm"
              >
                <option value="" disabled>Pilih kelas kamu</option>
                {DAFTAR_KELAS.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-slate-700 font-semibold text-sm">Nomor WhatsApp (Aktif)</Label>
              <Input
                placeholder="Contoh: 08123456789"
                type="tel"
                value={nomorWa}
                onChange={(e) => setNomorWa(e.target.value)}
                className="rounded-xl border-slate-200 focus:border-sky-400 bg-white"
              />
            </div>

            {/* ✅ Field Request/Keterangan */}
            <div className="space-y-1.5">
              <Label className="text-slate-700 font-semibold text-sm flex items-center gap-2">
                 Catatan / Request Pesanan
                <span className="text-slate-400 font-normal text-xs">(Opsional)</span>
              </Label>
              <textarea
                placeholder="Contoh: Tidak pakai es, Pedas level 3, dll..."
                value={request}
                onChange={(e) => setRequest(e.target.value)}
                rows={3}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 transition-all shadow-sm resize-none"
              />
            </div>

            {/* Checkbox Konfirmasi */}
            <label className="flex items-start gap-3 cursor-pointer group mt-2.5">
              <div className="relative mt-0.5 shrink-0">
                <input
                  type="checkbox"
                  checked={sudahCek}
                  onChange={(e) => setSudahCek(e.target.checked)}
                  className="sr-only"
                />
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                  sudahCek ? "bg-primary border-primary" : "border-slate-300 group-hover:border-sky-400 bg-white"
                }`}>
                  {sudahCek && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>
              <span className="text-sm text-slate-600 font-medium leading-snug">
                Saya mengkonfirmasi bahwa pesanan dan data di atas sudah benar.
              </span>
            </label>

            <button
              className={`w-full py-3.5 rounded-xl font-bold tracking-wide transition-all mt-2 shadow-md ${
                sudahCek
                  ? "bg-primary text-primary-foreground hover:bg-primary/95 active:scale-95"
                  : "bg-slate-100 text-slate-400 cursor-not-allowed"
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
        request={request}
        totalHarga={totalHarga}
        loading={loading}
        onConfirm={handleKonfirmasi}
        onCancel={() => setShowKonfirmasi(false)}
      />
    </main>
  );
}