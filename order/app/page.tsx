"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Menu, ItemKeranjang, VarianDipilih } from "@/types";
import MenuCard from "@/components/isi/MenuCard";
import KonfirmasiOrder from "@/components/isi/KonfirmasiOrder";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { toast } from "sonner";
import { Search, ArrowRight, ShoppingCart, Minus, Plus, Trash2, UtensilsCrossed } from "lucide-react";
import { cartItemKey, formatOpsiLabel, formatVarianLabel } from "@/lib/utils";

const NAMA_EVENT = "Dapur Trilogii";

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

export default function OrderPage() {
  const [menuList, setMenuList] = useState<Menu[]>([]);
  const [keranjang, setKeranjang] = useState<ItemKeranjang[]>([]);
  const [nama, setNama] = useState("");
  const [kelas, setKelas] = useState("");
  const [nomorWa, setNomorWa] = useState("");
  const [request, setRequest] = useState("");
  const [search, setSearch] = useState("");
  const [jenisAktif, setJenisAktif] = useState("Semua");
  const [showForm, setShowForm] = useState(false);
  const [showKonfirmasi, setShowKonfirmasi] = useState(false);
  const [sudahCek, setSudahCek] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMenu();
  }, []);

  async function fetchMenu() {
    const { data } = await supabase
      .from("menu")
      .select("*")
      .eq("tersedia", true)
      .order("created_at");
    if (data) {
      setMenuList(
        data.map((m) => ({
          ...m,
          opsi: Array.isArray(m.opsi) ? m.opsi : [],
          varian: Array.isArray(m.varian) ? m.varian : [],
        }))
      );
    }
  }

  const totalItem = keranjang.reduce((acc, i) => acc + i.jumlah, 0);
  const totalHarga = keranjang.reduce((acc, i) => acc + i.menu.harga * i.jumlah, 0);

  const menuFiltered = menuList.filter((m) => {
    const cocokJenis = jenisAktif === "Semua" || m.jenis === jenisAktif;
    const cocokSearch = m.nama.toLowerCase().includes(search.toLowerCase());
    return cocokJenis && cocokSearch;
  });

  function tambah(menu: Menu, opsiDipilih: string[] = [], varianDipilih: VarianDipilih[] = []) {
    const totalItemMenuIni = keranjang
      .filter((k) => k.menu.id === menu.id)
      .reduce((acc, curr) => acc + curr.jumlah, 0);

    const targetKey = cartItemKey(menu.id, opsiDipilih, varianDipilih);
    const itemSatuVarian = keranjang.find(
      (k) => cartItemKey(k.menu.id, k.opsi_dipilih, k.varian_dipilih) === targetKey
    );

    const penambahan = itemSatuVarian
      ? 1
      : varianDipilih.length > 0
      ? varianDipilih.reduce((a, b) => a + b.jumlah, 0)
      : 1;

    if (totalItemMenuIni + penambahan > menu.stok) {
      toast.error(`Stok ${menu.nama} terbatas! Maksimal ${menu.stok} porsi.`);
      return;
    }

    setKeranjang((prev) => {
      if (itemSatuVarian) {
        return prev.map((k) =>
          cartItemKey(k.menu.id, k.opsi_dipilih, k.varian_dipilih) === targetKey
            ? { ...k, jumlah: k.jumlah + 1 }
            : k
        );
      }
      return [...prev, { menu, jumlah: penambahan, opsi_dipilih: opsiDipilih, varian_dipilih: varianDipilih }];
    });
  }

  function kurangi(key: string) {
    setKeranjang((prev) => {
      const ex = prev.find(
        (k) => cartItemKey(k.menu.id, k.opsi_dipilih, k.varian_dipilih) === key
      );
      if (ex?.jumlah === 1) {
        return prev.filter(
          (k) => cartItemKey(k.menu.id, k.opsi_dipilih, k.varian_dipilih) !== key
        );
      }
      return prev.map((k) =>
        cartItemKey(k.menu.id, k.opsi_dipilih, k.varian_dipilih) === key
          ? { ...k, jumlah: k.jumlah - 1 }
          : k
      );
    });
  }

  function hapus(key: string) {
    setKeranjang((prev) =>
      prev.filter(
        (k) => cartItemKey(k.menu.id, k.opsi_dipilih, k.varian_dipilih) !== key
      )
    );
  }

  function handleLanjut() {
    if (keranjang.length === 0) {
      toast.error("Pilih menu dulu!");
      return;
    }
    setSudahCek(false);
    setShowForm(true);
  }

  function handleCheckout() {
    if (!nama.trim() || !kelas || !nomorWa.trim()) {
      toast.error("Semua field wajib diisi!");
      return;
    }
    if (!sudahCek) {
      toast.error("Centang konfirmasi pesanan dulu!");
      return;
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
      request: request || "",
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
    setRequest("");
    setSudahCek(false);
    setShowKonfirmasi(false);
  }

  return (
    <main className="min-h-screen dot-pattern pb-28">
      {/* Header Dapur Trilogii (Pastel Yellow Vibe) */}
      <header className="trilogii-gradient text-slate-900 px-4 pt-8 pb-7 relative overflow-hidden shadow-md border-b border-yellow-300">
        <div className="absolute -top-12 -right-12 w-44 h-44 bg-yellow-200/40 rounded-full blur-xl animate-pulse" />
        <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-amber-300/30 rounded-full blur-xl" />

        <div className="relative max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/80 shadow-xs flex items-center justify-center border border-yellow-300">
                <UtensilsCrossed className="w-6 h-6 text-yellow-700" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900">{NAMA_EVENT}</h1>
                <p className="text-slate-800 text-xs md:text-sm font-bold tracking-wide mt-0.5">Lezat, Fresh & Siap Diantar 💛</p>
              </div>
            </div>
            <button
              onClick={handleLanjut}
              className="relative p-3 bg-slate-900 text-white hover:bg-slate-800 active:scale-95 rounded-2xl transition-all shadow-md"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalItem > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-xs font-black w-5 h-5 rounded-full flex items-center justify-center animate-bounce shadow-xs">
                  {totalItem}
                </span>
              )}
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              placeholder="Cari makanan favorit atau minuman segar..."
              className="w-full bg-white/90 border border-yellow-300/80 text-slate-900 placeholder-slate-400 rounded-2xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 transition-all shadow-xs"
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
            { val: "Semua", label: "✨ Semua Menu" },
            { val: "makanan", label: "🍱 Makanan" },
            { val: "minuman", label: "🥤 Minuman" },
          ].map((j) => (
            <button
              key={j.val}
              onClick={() => setJenisAktif(j.val)}
              className={`px-4 py-2 rounded-2xl text-xs md:text-sm font-extrabold tracking-wide transition-all ${
                jenisAktif === j.val
                  ? "bg-slate-900 text-yellow-400 shadow-md border border-slate-900"
                  : "bg-white text-slate-700 border border-yellow-200 hover:border-yellow-400 shadow-xs"
              }`}
            >
              {j.label}
            </button>
          ))}
        </div>

        {/* Grid Menu */}
        {menuFiltered.length === 0 ? (
          <div className="text-center py-16 bg-white/80 backdrop-blur rounded-3xl border border-yellow-200 shadow-xs">
            <p className="text-5xl mb-4 animate-bounce">🍳</p>
            <p className="text-slate-500 text-sm font-semibold">Menu sedang kosong atau tidak ditemukan</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 fade-in">
            {menuFiltered.map((menu) => (
              <MenuCard
                key={menu.id}
                menu={menu}
                keranjang={keranjang}
                onTambah={(m, o, v) => tambah(m, o, v)}
                onKurang={(id, o, v) => kurangi(cartItemKey(id, o, v))}
              />
            ))}
          </div>
        )}
      </div>

      {/* Floating Button */}
      {totalItem > 0 && (
        <button
          onClick={handleLanjut}
          className="float-btn fixed bottom-6 right-4 left-4 sm:left-auto sm:right-6 sm:w-auto z-50 flex items-center justify-between sm:justify-center gap-4 bg-slate-900 text-yellow-400 px-6 py-4.5 rounded-2xl shadow-xl border border-slate-800 font-extrabold text-sm active:scale-95 transition-transform"
        >
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-yellow-400" />
            <span>{totalItem} Pilihan</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white font-black text-base">Rp {totalHarga.toLocaleString("id-ID")}</span>
            <div className="bg-yellow-400 text-slate-900 rounded-xl p-1 font-bold">
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </div>
          </div>
        </button>
      )}

      {/* Sheet Form Pemesanan */}
      <Sheet open={showForm} onOpenChange={setShowForm}>
        <SheetContent side="bottom" className="rounded-t-3xl max-h-[92vh] overflow-y-auto bg-yellow-50/95 backdrop-blur-md border-t border-yellow-200">
          <div className="w-12 h-1.5 bg-yellow-300 rounded-full mx-auto mb-4" />
          <SheetHeader className="mb-4 text-center">
            <SheetTitle className="text-slate-900 font-black text-xl flex items-center justify-center gap-2">💛 Detail Pemesanan</SheetTitle>
            <SheetDescription className="text-slate-600 text-sm">Lengkapi data kamu di bawah ini</SheetDescription>
          </SheetHeader>

          {/* Ringkasan Keranjang */}
          <div className="bg-white rounded-2xl border border-yellow-200 divide-y divide-yellow-100 mb-5 shadow-xs max-w-md mx-auto">
            {keranjang.map((item) => {
              const itemKey = cartItemKey(item.menu.id, item.opsi_dipilih, item.varian_dipilih);
              const totalItemMenuIni = keranjang
                .filter((k) => k.menu.id === item.menu.id)
                .reduce((acc, curr) => acc + curr.jumlah, 0);
              const sudahMaksimal = totalItemMenuIni >= item.menu.stok;

              return (
                <div key={itemKey} className="flex items-center gap-3 px-4 py-3.5">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{item.menu.nama}</p>
                    {item.varian_dipilih && item.varian_dipilih.length > 0 && (
                      <p className="text-xs text-amber-700 font-semibold mt-0.5">
                        {formatVarianLabel(item.varian_dipilih)}
                      </p>
                    )}
                    {item.opsi_dipilih && item.opsi_dipilih.length > 0 && (
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Req: {formatOpsiLabel(item.opsi_dipilih)}
                      </p>
                    )}
                    <p className="text-xs text-yellow-600 font-extrabold mt-0.5">
                      Rp {(item.menu.harga * item.jumlah).toLocaleString("id-ID")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      className="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-200"
                      onClick={() => kurangi(itemKey)}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-sm font-black w-5 text-center text-slate-900">{item.jumlah}</span>
                    <button
                      className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold transition-all ${
                        sudahMaksimal
                          ? "bg-slate-100 text-slate-300 cursor-not-allowed border border-slate-200"
                          : "bg-yellow-400 text-slate-900 hover:bg-yellow-500"
                      }`}
                      onClick={() => !sudahMaksimal && tambah(item.menu, item.opsi_dipilih, item.varian_dipilih)}
                      disabled={sudahMaksimal}
                      title={sudahMaksimal ? "Stok maksimal tercapai" : "Tambah porsi"}
                    >
                      <Plus className="w-3 h-3 stroke-[3]" />
                    </button>
                    <button
                      className="w-7 h-7 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center hover:bg-rose-100"
                      onClick={() => hapus(itemKey)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
            <div className="flex justify-between px-4 py-4 font-black text-slate-900 border-t border-yellow-200 bg-yellow-100/40 rounded-b-2xl">
              <span className="text-slate-600 text-sm">Total Pembayaran</span>
              <span className="text-yellow-700 font-black text-base">Rp {totalHarga.toLocaleString("id-ID")}</span>
            </div>
          </div>

          {/* Form */}
          <div className="space-y-4 max-w-md mx-auto pb-6">
            <div className="space-y-1.5">
              <Label className="text-slate-800 font-bold text-sm">Nama Lengkap</Label>
              <Input
                placeholder="Nama lengkap kamu"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="rounded-xl border-slate-300 focus:border-yellow-500 focus:ring-yellow-400 bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-slate-800 font-bold text-sm">Kelas / Bagian</Label>
              <select
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-yellow-500 transition-all shadow-xs font-medium"
              >
                <option value="" disabled>Pilih kelas kamu</option>
                {DAFTAR_KELAS.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-slate-800 font-bold text-sm">Nomor WhatsApp (Aktif)</Label>
              <Input
                placeholder="Contoh: 08123456789"
                type="tel"
                value={nomorWa}
                onChange={(e) => setNomorWa(e.target.value)}
                className="rounded-xl border-slate-300 focus:border-yellow-500 focus:ring-yellow-400 bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-slate-800 font-bold text-sm flex items-center gap-2">
                Catatan Pesanan
                <span className="text-slate-400 font-normal text-xs">(Opsional)</span>
              </Label>
              <textarea
                placeholder="Contoh: Tidak pakai es, Titip di kelas, dll..."
                value={request}
                onChange={(e) => setRequest(e.target.value)}
                rows={3}
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 transition-all shadow-xs resize-none"
              />
            </div>

            <label className="flex items-start gap-3 cursor-pointer group mt-2.5">
              <div className="relative mt-0.5 shrink-0">
                <input
                  type="checkbox"
                  checked={sudahCek}
                  onChange={(e) => setSudahCek(e.target.checked)}
                  className="sr-only"
                />
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                  sudahCek ? "bg-yellow-400 border-yellow-500 text-slate-900" : "border-slate-300 group-hover:border-yellow-400 bg-white"
                }`}>
                  {sudahCek && (
                    <svg className="w-3.5 h-3.5 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
              className={`w-full py-3.5 rounded-2xl font-black tracking-wide transition-all mt-2 shadow-md ${
                sudahCek
                  ? "bg-slate-900 text-yellow-400 hover:bg-slate-800 active:scale-95"
                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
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