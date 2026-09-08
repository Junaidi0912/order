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
import { LogOut, Plus, Pencil, Trash2, ImageIcon, UtensilsCrossed } from "lucide-react";
import Image from "next/image";
import { formatVarianLabel, formatOpsiLabel } from "@/lib/utils";

const NAMA_EVENT = "Dapur Trilogii";

type FormMenu = {
  nama: string;
  harga: string;
  jenis: "makanan" | "minuman";
  tersedia: boolean;
  stok: string;
  foto_url: string;
  deskripsi: string;
  opsi: string;
  varian: string;
};

const formKosong: FormMenu = {
  nama: "", harga: "", jenis: "makanan", tersedia: true, stok: "0", foto_url: "", deskripsi: "", opsi: "", varian: "",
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
            varian: Array.isArray(m.varian) ? m.varian : [],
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
          varian: Array.isArray(m.varian) ? m.varian : [],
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

    const varianList = form.varian
      .split("\n")
      .map((v) => v.trim())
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
      varian: varianList,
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
      {/* Header Dapur Trilogii */}
      <header className="trilogii-gradient text-slate-900 px-4 pt-6 pb-5 relative overflow-hidden shadow-md border-b border-yellow-300">
        <div className="max-w-5xl mx-auto flex items-center justify-between relative">
          <div>
            <p className="text-slate-800 text-xs uppercase tracking-widest font-black">{NAMA_EVENT}</p>
            <h1 className="text-xl font-black mt-0.5 tracking-tight flex items-center gap-2 text-slate-900">
              <UtensilsCrossed className="w-5 h-5 text-slate-900" /> Admin Dashboard
            </h1>
          </div>
          <div className="flex gap-2">
            <PreviewMenu menuList={menuList} />
            <button
              onClick={handleLogout}
              className="p-2.5 bg-slate-900 text-yellow-400 rounded-xl hover:bg-slate-800 transition-all shadow-xs"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-5 space-y-4">
        {/* Tab */}
        <div className="flex gap-2 bg-white rounded-2xl p-1 border border-yellow-200 shadow-xs w-fit">
          {[{ val: "menu", label: "Kelola Menu" }, { val: "riwayat", label: "Riwayat Pesanan" }].map((t) => (
            <button
              key={t.val}
              onClick={() => setTab(t.val as "menu" | "riwayat")}
              className={`px-4 py-2 rounded-xl text-sm font-extrabold transition-all ${
                tab === t.val ? "bg-slate-900 text-yellow-400 shadow-sm" : "text-slate-700 hover:text-slate-900 hover:bg-yellow-50"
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
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-yellow-400 rounded-xl text-sm font-black hover:bg-slate-800 active:scale-95 transition-all shadow-md"
              >
                <Plus className="w-4 h-4 stroke-[3]" /> Tambah Menu
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-yellow-200 overflow-x-auto shadow-xs">
              <Table>
                <TableHeader>
                  <TableRow className="bg-yellow-50/60 border-b border-yellow-200">
                    {["Foto", "Nama", "Jenis", "Harga", "Varian", "Stok", "Status", "Aksi"].map((h) => (
                      <TableHead key={h} className="text-xs font-black text-slate-700 uppercase tracking-wider">{h}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {menuList.map((menu) => (
                    <TableRow key={menu.id} className="hover:bg-yellow-50/40 transition-colors border-b border-slate-100">
                      <TableCell>
                        <div className="relative w-12 h-12 rounded-xl bg-yellow-50 overflow-hidden border border-yellow-200">
                          {menu.foto_url
                            ? <Image src={menu.foto_url} alt={menu.nama} fill className="object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-xl">{menu.jenis === "minuman" ? "🥤" : "🍱"}</div>
                          }
                        </div>
                      </TableCell>
                      <TableCell className="font-extrabold text-slate-900">{menu.nama}</TableCell>
                      <TableCell>
                        <span className="text-xs bg-yellow-100 text-yellow-800 px-2.5 py-1 rounded-full font-bold capitalize">
                          {menu.jenis === "minuman" ? "🥤" : "🍱"} {menu.jenis}
                        </span>
                      </TableCell>
                      <TableCell className="font-bold text-yellow-600">Rp {menu.harga.toLocaleString("id-ID")}</TableCell>
                      <TableCell className="text-xs text-slate-600">
                        {menu.varian && menu.varian.length > 0 ? (
                          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-semibold">
                            {menu.varian.join(", ")}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className={`font-black text-sm ${menu.stok <= 5 ? "text-rose-500" : "text-slate-800"}`}>
                          {menu.stok}
                        </span>
                      </TableCell>
                      <TableCell>
                        <button
                          onClick={() => toggleTersedia(menu)}
                          className={`text-xs px-3 py-1 rounded-full font-bold transition-all ${
                            menu.tersedia ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {menu.tersedia ? "✓ Tersedia" : "✗ Nonaktif"}
                        </button>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <button
                            className="w-8 h-8 rounded-xl bg-yellow-50 border border-yellow-200 text-yellow-700 hover:bg-yellow-100 flex items-center justify-center transition-all"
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
                                varian: (menu.varian ?? []).join("\n"),
                              });
                              setFotoFile(null);
                              setShowForm(true);
                            }}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-100 text-rose-500 hover:bg-rose-100 flex items-center justify-center transition-all"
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
          <div className="bg-white rounded-2xl border border-yellow-200 overflow-x-auto shadow-xs">
            <Table>
              <TableHeader>
                <TableRow className="bg-yellow-50/60 border-b border-yellow-200">
                  {["Waktu", "Nama", "Kelas", "Menu & Varian", "Catatan", "Total", "Status"].map((h) => (
                    <TableHead key={h} className="text-xs font-black text-slate-700 uppercase tracking-wider">{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {pesananList.map((p) => (
                  <TableRow key={p.id} className="hover:bg-yellow-50/40 transition-colors border-b border-slate-100">
                    <TableCell className="text-xs text-slate-400 whitespace-nowrap">
                      {new Date(p.created_at).toLocaleString("id-ID")}
                    </TableCell>
                    <TableCell className="font-extrabold text-slate-800">{p.nama_pelanggan}</TableCell>
                    <TableCell className="text-slate-600 font-semibold">{p.kelas}</TableCell>
                    <TableCell>
                      <ul className="text-xs space-y-1">
                        {p.items.map((item, i) => (
                          <li key={i} className="text-slate-800 font-medium">
                            <span className="font-bold">{item.menu.nama}</span> <span className="text-yellow-600 font-black">×{item.jumlah}</span>
                            {item.varian_dipilih && item.varian_dipilih.length > 0 && (
                              <span className="text-amber-700 font-bold block text-[11px]">{formatVarianLabel(item.varian_dipilih)}</span>
                            )}
                            {(item.opsi_dipilih?.length ?? 0) > 0 && (
                              <span className="text-slate-400 text-[11px] block">{formatOpsiLabel(item.opsi_dipilih)}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </TableCell>
                    <TableCell className="text-xs text-slate-600 max-w-[180px]">
                      {p.request?.trim() ? p.request : <span className="text-slate-300">—</span>}
                    </TableCell>
                    <TableCell className="font-black text-yellow-600 whitespace-nowrap">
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
        <DialogContent className="rounded-3xl border border-yellow-200 bg-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-slate-900 font-black text-lg">{editId ? "Edit Menu" : "Tambah Menu Baru"}</DialogTitle>
            <DialogDescription className="text-slate-500 text-xs">Kelola informasi menu & varian Dapur Trilogii</DialogDescription>
          </DialogHeader>
          <div className="space-y-3.5 max-h-[60vh] overflow-y-auto pr-1">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Nama Menu</Label>
              <Input
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                placeholder="Contoh: Kue Brownies"
                className="rounded-xl border-slate-300 focus:border-yellow-500 focus:ring-yellow-400"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Jenis Menu</Label>
              <Select value={form.jenis} onValueChange={(val) => setForm({ ...form, jenis: val as "makanan" | "minuman" })}>
                <SelectTrigger className="rounded-xl border-slate-300"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="makanan">🍱 Makanan</SelectItem>
                  <SelectItem value="minuman">🥤 Minuman</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">Harga (Rp)</Label>
                <Input
                  type="number"
                  value={form.harga}
                  onChange={(e) => setForm({ ...form, harga: e.target.value })}
                  placeholder="15000"
                  className="rounded-xl border-slate-300 focus:border-yellow-500"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">Stok Porsi</Label>
                <Input
                  type="number"
                  value={form.stok}
                  onChange={(e) => setForm({ ...form, stok: e.target.value })}
                  placeholder="50"
                  className="rounded-xl border-slate-300 focus:border-yellow-500"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Deskripsi Menu</Label>
              <textarea
                value={form.deskripsi}
                onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                placeholder="Contoh: Kue lembut dibuat dengan coklat belgian asli..."
                rows={2}
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:border-yellow-500 focus:ring-yellow-400 resize-none"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                <span>Varian Rasa/Varian Menu (Shopee Style)</span>
                <span className="text-amber-600 font-semibold text-[11px]">1 varian per baris</span>
              </Label>
              <textarea
                value={form.varian}
                onChange={(e) => setForm({ ...form, varian: e.target.value })}
                placeholder={`Contoh:\nCoklat\nVanila\nKeju`}
                rows={3}
                className="w-full rounded-xl border border-yellow-300 bg-yellow-50/40 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-yellow-500 focus:ring-yellow-400 font-medium resize-none"
              />
              <p className="text-[11px] text-slate-400">Pembeli bisa memilih kuantitas tiap varian saat memesan.</p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Request Opsi Checkbox (Opsional)</Label>
              <textarea
                value={form.opsi}
                onChange={(e) => setForm({ ...form, opsi: e.target.value })}
                placeholder={`Contoh:\nPedas Lvl 1\nPedas Lvl 2`}
                rows={2}
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:border-yellow-500 focus:ring-yellow-400 resize-none"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">Foto Menu</Label>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => setFotoFile(e.target.files?.[0] ?? null)} />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full py-2.5 border-2 border-dashed border-yellow-300 bg-yellow-50/30 rounded-xl text-sm text-yellow-700 font-bold hover:border-yellow-400 transition-all flex items-center justify-center gap-2"
              >
                <ImageIcon className="w-4 h-4" />
                {fotoFile ? fotoFile.name : "Pilih Foto Menu"}
              </button>
              {(fotoFile || form.foto_url) && (
                <div className="relative w-full h-32 rounded-xl bg-slate-100 overflow-hidden border border-slate-200">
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
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" className="rounded-2xl font-bold border-slate-200" onClick={() => setShowForm(false)}>Batal</Button>
            <button
              onClick={handleSimpan}
              disabled={loadingSave}
              className="px-5 py-2.5 bg-slate-900 text-yellow-400 rounded-2xl font-black hover:bg-slate-800 active:scale-95 transition-all disabled:opacity-50 shadow-md"
            >
              {loadingSave ? "Menyimpan..." : "Simpan Menu"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}