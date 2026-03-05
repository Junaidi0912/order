"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Menu, ItemKeranjang } from "@/types";
import MenuCard from "@/components/isi/MenuCard";
import Keranjang from "@/components/isi/Keranjang";
import FormOrder from "@/components/isi/FormOrder";
import KonfirmasiOrder from "@/components/isi/KonfirmasiOrder";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Search } from "lucide-react";

export default function OrderPage() {
  const [menuList, setMenuList] = useState<Menu[]>([]);
  const [keranjang, setKeranjang] = useState<ItemKeranjang[]>([]);
  const [nama, setNama] = useState("");
  const [kelas, setKelas] = useState("");
  const [search, setSearch] = useState("");
  const [kategoriAktif, setKategoriAktif] = useState("Semua");
  const [showKonfirmasi, setShowKonfirmasi] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchMenu() {
      const { data } = await supabase.from("menu").select("*").order("created_at");
      if (data) setMenuList(data);
    }
    fetchMenu();
  }, []);

  const kategoriList = ["Semua", ...Array.from(new Set(menuList.map((m) => m.kategori).filter(Boolean)))];

  const menuFiltered = menuList.filter((m) => {
    const cocokKategori = kategoriAktif === "Semua" || m.kategori === kategoriAktif;
    const cocokSearch = m.nama.toLowerCase().includes(search.toLowerCase());
    return cocokKategori && cocokSearch;
  });

  function tambahKeKeranjang(menu: Menu) {
    setKeranjang((prev) => {
      const existing = prev.find((k) => k.menu.id === menu.id);
      if (existing) {
        return prev.map((k) => k.menu.id === menu.id ? { ...k, jumlah: k.jumlah + 1 } : k);
      }
      return [...prev, { menu, jumlah: 1 }];
    });
  }

  function kurangiKeranjang(menuId: string) {
    setKeranjang((prev) => {
      const existing = prev.find((k) => k.menu.id === menuId);
      if (existing && existing.jumlah === 1) {
        return prev.filter((k) => k.menu.id !== menuId);
      }
      return prev.map((k) => k.menu.id === menuId ? { ...k, jumlah: k.jumlah - 1 } : k);
    });
  }

  function hapusDariKeranjang(menuId: string) {
    setKeranjang((prev) => prev.filter((k) => k.menu.id !== menuId));
  }

  function handleCheckout() {
    if (!nama.trim() || !kelas.trim()) {
      toast.error("Isi nama dan kelas dulu ya!");
      return;
    }
    if (keranjang.length === 0) {
      toast.error("Keranjang masih kosong!");
      return;
    }
    setShowKonfirmasi(true);
  }

  async function handleKonfirmasi() {
    setLoading(true);
    const totalHarga = keranjang.reduce((acc, item) => acc + item.menu.harga * item.jumlah, 0);

    const { error } = await supabase.from("pesanan").insert({
      nama_pelanggan: nama,
      kelas,
      items: keranjang,
      total_harga: totalHarga,
      status: "baru",
    });

    setLoading(false);

    if (error) {
      toast.error("Gagal mengirim pesanan, coba lagi!");
      return;
    }

    toast.success("Pesanan berhasil dikirim!");
    setKeranjang([]);
    setNama("");
    setKelas("");
    setShowKonfirmasi(false);
  }

  const totalHarga = keranjang.reduce((acc, item) => acc + item.menu.harga * item.jumlah, 0);

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background border-b px-4 py-3 flex items-center justify-between gap-3">
        <h1 className="font-bold text-lg shrink-0">🍽️ Menu</h1>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari menu..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Keranjang keranjang={keranjang} onHapus={hapusDariKeranjang} onCheckout={handleCheckout} />
      </header>

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        {/* Form Pelanggan */}
        <FormOrder nama={nama} kelas={kelas} onNamaChange={setNama} onKelasChange={setKelas} />

        {/* Filter Kategori */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {kategoriList.map((k) => (
            <Badge
              key={k}
              variant={kategoriAktif === k ? "default" : "outline"}
              className="cursor-pointer whitespace-nowrap"
              onClick={() => setKategoriAktif(k)}
            >
              {k}
            </Badge>
          ))}
        </div>

        {/* Grid Menu */}
        {menuFiltered.length === 0 ? (
          <p className="text-center text-muted-foreground py-10">Menu tidak ditemukan</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {menuFiltered.map((menu) => (
              <MenuCard
                key={menu.id}
                menu={menu}
                keranjang={keranjang}
                onTambah={tambahKeKeranjang}
                onKurang={kurangiKeranjang}
              />
            ))}
          </div>
        )}
      </div>

      {/* Konfirmasi Order */}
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