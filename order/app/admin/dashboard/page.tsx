"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Menu, Pesanan } from "@/types";
import PreviewMenu from "@/components/isi/PreviewMenu";
import StatusBadge from "@/components/isi/StatusBadge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { LogOut, Plus, Pencil, Trash2, ImageIcon } from "lucide-react";
import Image from "next/image";

const NAMA_EVENT = "Bisnis Day 2026";

type FormMenu = {
  nama: string;
  harga: string;
  jenis: "makanan" | "minuman";
  tersedia: boolean;
  stok: string;
  foto_url: string;
  deskripsi: string;
  opsi: string;
};

const formKosong: FormMenu = {
  nama: "", harga: "", jenis: "makanan", tersedia: true, stok: "0", foto_url: "", deskripsi: "", opsi: "",
};

export default function AdminDashboard() {
  const router = useRouter();
  const [menuList, setMenuList] = useState<Menu[]>([]);
  const [pesananList, setPesananList] = useState<Pesanan[]>([]);
  const [tab, setTab] = useState<"menu" | "riwayat">("menu");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormMenu>(formKosong);
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [loadingSave, setLoadingSave] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function fetchMenu() {
      const { data } = await supabase.from("menu").select("*").order("created_at");
      if (data) {
        setMenuList(
          data.map((m) => ({
            ...m,
            opsi: Array.isArray(m.opsi) ? m.opsi : [],
          }))
        );
      }
    }
    async function fetchPesanan() {
      const { data } = await supabase.from("pesanan").select("*").order("created_at", { ascending: false });
      if (data) setPesananList(data);
    }
    fetchMenu();
    fetchPesanan();
  }, []);

  async function refreshMenu() {
    const { data } = await supabase.from("menu").select("*").order("created_at");
    if (data) {
      setMenuList(
        data.map((m) => ({
          ...m,
          opsi: Array.isArray(m.opsi) ? m.opsi : [],
        }))
      );
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/admin");
  }

  async function uploadFoto(file: File): Promise<string | null> {
    const ext = file.name.split(".").pop();
    const fileName = `${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("menu-foto").upload(fileName, file);
    if (error) { toast.error(`Gagal upload foto: ${error.message}`); return null; }
    const { data } = supabase.storage.from("menu-foto").getPublicUrl(fileName);
    return data.publicUrl;
  }

  async function handleSimpan() {
    if (!form.nama || !form.harga) { toast.error("Nama dan harga wajib diisi!"); return; }
    setLoadingSave(true);
    let foto_url = form.foto_url;
    if (fotoFile) {
      const url = await uploadFoto(fotoFile);
      if (!url) { setLoadingSave(false); return; }
      foto_url = url;
    }
    const opsiList = form.opsi
      .split("\n")
      .map((o) => o.trim())
      .filter(Boolean);

    const payload = {
      nama: form.nama,
      harga: parseInt(form.harga),
      jenis: form.jenis,
      tersedia: form.tersedia,
      stok: parseInt(form.stok) || 0,
      foto_url,
      deskripsi: form.deskripsi || null,
      opsi: opsiList,
    };
    if (editId) {
      const { error } = await supabase.from("menu").update(payload).eq("id", editId);
      if (error) toast.error("Gagal update menu!"); else toast.success("Menu diperbarui!");
    } else {
      const { error } = await supabase.from("menu").insert(payload);
      if (error) toast.error("Gagal tambah menu!"); else toast.success("Menu ditambahkan!");
    }
    setLoadingSave(false);
    setShowForm(false);
    refreshMenu();
  }

  async function handleHapus(id: string) {
    const { error } = await supabase.from("menu").delete().eq("id", id);
    if (error) toast.error("Gagal hapus menu!");
    else { toast.success("Menu dihapus!"); refreshMenu(); }
  }

  async function toggleTersedia(menu: Menu) {
    await supabase.from("menu").update({ tersedia: !menu.tersedia }).eq("id", menu.id);
    refreshMenu();
  }

  return (
    <main className="min-h-screen dot-pattern">
      {/* Header */}
      <header className="ocean-gradient text-white px-4 pt-6 pb-5 relative overflow-hidden shadow-lg border-b border-sky-950">
        <div className="absolute -top-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-md" />
        <div className="max-w-5xl mx-auto flex items-center justify-between relative">
          <div>
            <p className="text-sky-300 text-xs uppercase tracking-widest font-bold">{NAMA_EVENT}</p>
            <h1 className="text-xl font-extrabold mt-0.5 tracking-tight flex items-center gap-2">🌊 ⚙️ Admin Panel</h1>
          </div>
          <div className="flex gap-2">
            <PreviewMenu menuList={menuList} />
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
        {/* Tab */}
        <div className="flex gap-2 bg-white rounded-2xl p-1 border border-gray-100 shadow-sm w-fit">
          {[{ val: "menu", label: "Kelola Menu" }, { val: "riwayat", label: "Riwayat Pesanan" }].map((t) => (
            <button
              key={t.val}
              onClick={() => setTab(t.val as "menu" | "riwayat")}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                tab === t.val ? "bg-[#0c4a6e] text-white shadow-md" : "text-sky-700 hover:text-sky-900 hover:bg-sky-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Menu */}
        {tab === "menu" && (
          <div className="space-y-3">
            <div className="flex justify-end">
              <button
                onClick={() => { setEditId(null); setForm(formKosong); setFotoFile(null); setShowForm(true); }}
                className="flex items-center gap-2 px-4 py-2 bg-[#0c4a6e] text-white rounded-xl text-sm font-semibold hover:bg-[#0284c7] active:scale-95 transition-all shadow-md"
              >
                <Plus className="w-4 h-4" /> Tambah Menu
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 overflow-x-auto shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50 border-b border-gray-100">
                    {["Foto", "Nama", "Jenis", "Harga", "Stok", "Status", "Aksi"].map((h) => (
                      <TableHead key={h} className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {menuList.map((menu) => (
                    <TableRow key={menu.id} className="hover:bg-blue-50/30 transition-colors border-b border-gray-50">
                      <TableCell>
                        <div className="relative w-12 h-12 rounded-xl bg-gray-100 overflow-hidden">
                          {menu.foto_url
                            ? <Image src={menu.foto_url} alt={menu.nama} fill className="object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-xl">{menu.jenis === "minuman" ? "🥤" : "🍱"}</div>
                          }
                        </div>
                      </TableCell>
                      <TableCell className="font-semibold text-gray-800">{menu.nama}</TableCell>
                      <TableCell>
                        <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-medium capitalize">
                          {menu.jenis === "minuman" ? "🥤" : "🍱"} {menu.jenis}
                        </span>
                      </TableCell>
                      <TableCell className="font-semibold text-blue-600">Rp {menu.harga.toLocaleString("id-ID")}</TableCell>
                      <TableCell>
                        <span className={`font-bold text-sm ${menu.stok <= 5 ? "text-red-500" : "text-gray-700"}`}>
                          {menu.stok}
                        </span>
                      </TableCell>
                      <TableCell>
                        <button
                          onClick={() => toggleTersedia(menu)}
                          className={`text-xs px-3 py-1 rounded-full font-semibold transition-all ${
                            menu.tersedia ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {menu.tersedia ? "✓ Tersedia" : "✗ Nonaktif"}
                        </button>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <button
                            className="w-8 h-8 rounded-lg bg-blue-50 text-blue-500 hover:bg-blue-100 flex items-center justify-center transition-all"
                            onClick={() => {
                              setEditId(menu.id);
                              setForm({
                                nama: menu.nama,
                                harga: String(menu.harga),
                                jenis: menu.jenis ?? "makanan",
                                tersedia: menu.tersedia,
                                stok: String(menu.stok ?? 0),
                                foto_url: menu.foto_url ?? "",
                                deskripsi: menu.deskripsi ?? "",
                                opsi: (menu.opsi ?? []).join("\n"),
                              });
                              setFotoFile(null);
                              setShowForm(true);
                            }}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            className="w-8 h-8 rounded-lg bg-red-50 text-red-400 hover:bg-red-100 flex items-center justify-center transition-all"
                            onClick={() => handleHapus(menu.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Tab Riwayat */}
        {tab === "riwayat" && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-x-auto shadow-sm">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  {["Waktu", "Nama", "Kelas", "Tempat", "Menu", "Request", "Total", "Status"].map((h) => (
                    <TableHead key={h} className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {pesananList.map((p) => (
                  <TableRow key={p.id} className="hover:bg-blue-50/30 transition-colors border-b border-gray-50">
                    <TableCell className="text-xs text-gray-400 whitespace-nowrap">
                      {new Date(p.created_at).toLocaleString("id-ID")}
                    </TableCell>
                    <TableCell className="font-semibold text-gray-800">{p.nama_pelanggan}</TableCell>
                    <TableCell className="text-gray-600">{p.kelas}</TableCell>
                    <TableCell className="text-gray-600">{p.tempat_pengantaran}</TableCell>
                    <TableCell>
                      <ul className="text-sm space-y-0.5">
                        {p.items.map((item, i) => (
                          <li key={i} className="text-gray-600">
                            {item.menu.nama} <span className="text-blue-500 font-medium">×{item.jumlah}</span>
                            {(item.opsi_dipilih?.length ?? 0) > 0 && (
                              <span className="text-gray-400 text-xs block">{item.opsi_dipilih?.join(", ")}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </TableCell>
                    <TableCell className="text-xs text-gray-600 max-w-[180px]">
                      {p.request?.trim() ? p.request : <span className="text-gray-300">—</span>}
                    </TableCell>
                    <TableCell className="font-bold text-blue-600 whitespace-nowrap">
                      Rp {p.total_harga.toLocaleString("id-ID")}
                    </TableCell>
                    <TableCell><StatusBadge status={p.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Dialog Form */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-[#1a2744]">{editId ? "Edit Menu" : "Tambah Menu"}</DialogTitle>
            <DialogDescription>{editId ? "Ubah informasi menu" : "Isi informasi menu baru"}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-700">Nama Menu</Label>
              <Input
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                placeholder="Contoh: Mie Ayam"
                className="rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-700">Jenis</Label>
              <Select value={form.jenis} onValueChange={(val) => setForm({ ...form, jenis: val as "makanan" | "minuman" })}>
                <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="makanan">🍱 Makanan</SelectItem>
                  <SelectItem value="minuman">🥤 Minuman</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Harga (Rp)</Label>
                <Input
                  type="number"
                  value={form.harga}
                  onChange={(e) => setForm({ ...form, harga: e.target.value })}
                  placeholder="15000"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Stok</Label>
                <Input
                  type="number"
                  value={form.stok}
                  onChange={(e) => setForm({ ...form, stok: e.target.value })}
                  placeholder="50"
                  className="rounded-xl"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-700">Deskripsi Menu</Label>
              <textarea
                value={form.deskripsi}
                onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                placeholder="Contoh: Daging ayam renyah disiram saus madu pedas khas laut..."
                className="flex min-h-[80px] w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 border-gray-200 focus:border-sky-400 focus:ring-sky-400"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-700">Pilihan Menu (opsional)</Label>
              <textarea
                value={form.opsi}
                onChange={(e) => setForm({ ...form, opsi: e.target.value })}
                placeholder={`Satu pilihan per baris, contoh:\nPedas Lvl 1\nPedas Lvl 2\nExtra Saus`}
                className="flex min-h-[80px] w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 border-gray-200 focus:border-sky-400 focus:ring-sky-400"
              />
              <p className="text-xs text-gray-400">Pelanggan bisa centang pilihan ini saat memesan.</p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-700">Foto Menu</Label>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => setFotoFile(e.target.files?.[0] ?? null)} />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full py-2.5 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-400 hover:border-blue-300 hover:text-blue-400 transition-all flex items-center justify-center gap-2"
              >
                <ImageIcon className="w-4 h-4" />
                {fotoFile ? fotoFile.name : "Pilih Foto"}
              </button>
              {(fotoFile || form.foto_url) && (
                <div className="relative w-full h-32 rounded-xl bg-gray-100 overflow-hidden">
                  <Image
                    src={fotoFile ? URL.createObjectURL(fotoFile) : form.foto_url}
                    alt="preview"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="rounded-xl" onClick={() => setShowForm(false)}>Batal</Button>
            <button
              onClick={handleSimpan}
              disabled={loadingSave}
              className="px-4 py-2 bg-[#0c4a6e] text-white rounded-xl font-semibold hover:bg-[#0284c7] active:scale-95 transition-all disabled:opacity-50"
            >
              {loadingSave ? "Menyimpan..." : "Simpan"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}