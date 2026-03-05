"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Menu, Pesanan } from "@/types";
import PreviewMenu from "@/components/isi/PreviewMenu";
import StatusBadge from "@/components/isi/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { LogOut, Plus, Pencil, Trash2, ImageIcon } from "lucide-react";
import Image from "next/image";

type FormMenu = {
  nama: string;
  harga: string;
  kategori: string;
  tersedia: boolean;
  foto_url: string;
};

const formKosong: FormMenu = { nama: "", harga: "", kategori: "", tersedia: true, foto_url: "" };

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
      if (data) setMenuList(data);
    }

    async function fetchPesanan() {
      const { data } = await supabase
        .from("pesanan")
        .select("*")
        .order("created_at", { ascending: false });
      if (data) setPesananList(data);
    }

    fetchMenu();
    fetchPesanan();
  }, []);

  async function refreshMenu() {
    const { data } = await supabase.from("menu").select("*").order("created_at");
    if (data) setMenuList(data);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/admin");
  }

  function bukaFormTambah() {
    setEditId(null);
    setForm(formKosong);
    setFotoFile(null);
    setShowForm(true);
  }

  function bukaFormEdit(menu: Menu) {
    setEditId(menu.id);
    setForm({
      nama: menu.nama,
      harga: String(menu.harga),
      kategori: menu.kategori ?? "",
      tersedia: menu.tersedia,
      foto_url: menu.foto_url ?? "",
    });
    setFotoFile(null);
    setShowForm(true);
  }

  async function uploadFoto(file: File): Promise<string | null> {
    const ext = file.name.split(".").pop();
    const fileName = `${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("menu-foto")
      .upload(fileName, file);

    if (error) {
      console.error("Upload error:", error.message);
      toast.error(`Gagal upload foto: ${error.message}`);
      return null;
    }

    const { data } = supabase.storage.from("menu-foto").getPublicUrl(fileName);
    return data.publicUrl;
  }

  async function handleSimpan() {
    if (!form.nama || !form.harga) {
      toast.error("Nama dan harga wajib diisi!");
      return;
    }

    setLoadingSave(true);
    let foto_url = form.foto_url;

    if (fotoFile) {
      const url = await uploadFoto(fotoFile);
      if (!url) {
        setLoadingSave(false);
        return;
      }
      foto_url = url;
    }

    const payload = {
      nama: form.nama,
      harga: parseInt(form.harga),
      kategori: form.kategori,
      tersedia: form.tersedia,
      foto_url,
    };

    if (editId) {
      const { error } = await supabase.from("menu").update(payload).eq("id", editId);
      if (error) toast.error("Gagal update menu!");
      else toast.success("Menu diperbarui!");
    } else {
      const { error } = await supabase.from("menu").insert(payload);
      if (error) toast.error("Gagal tambah menu!");
      else toast.success("Menu ditambahkan!");
    }

    setLoadingSave(false);
    setShowForm(false);
    refreshMenu();
  }

  async function handleHapus(id: string) {
    const { error } = await supabase.from("menu").delete().eq("id", id);
    if (error) toast.error("Gagal hapus menu!");
    else {
      toast.success("Menu dihapus!");
      refreshMenu();
    }
  }

  async function toggleTersedia(menu: Menu) {
    const { error } = await supabase
      .from("menu")
      .update({ tersedia: !menu.tersedia })
      .eq("id", menu.id);
    if (!error) refreshMenu();
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background border-b px-4 py-3 flex items-center justify-between">
        <h1 className="font-bold text-lg">⚙️ Admin Panel</h1>
        <div className="flex gap-2">
          <PreviewMenu menuList={menuList} />
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-4 space-y-4">
        {/* Tab */}
        <div className="flex gap-2">
          <Button variant={tab === "menu" ? "default" : "outline"} size="sm" onClick={() => setTab("menu")}>
            Kelola Menu
          </Button>
          <Button variant={tab === "riwayat" ? "default" : "outline"} size="sm" onClick={() => setTab("riwayat")}>
            Riwayat Pesanan
          </Button>
        </div>

        {/* Tab Menu */}
        {tab === "menu" && (
          <div className="space-y-3">
            <div className="flex justify-end">
              <Button size="sm" onClick={bukaFormTambah}>
                <Plus className="w-4 h-4 mr-1" /> Tambah Menu
              </Button>
            </div>

            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Foto</TableHead>
                    <TableHead>Nama</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Harga</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {menuList.map((menu) => (
                    <TableRow key={menu.id}>
                      <TableCell>
                        <div className="relative w-12 h-12 rounded bg-muted overflow-hidden">
                          {menu.foto_url ? (
                            <Image src={menu.foto_url} alt={menu.nama} fill className="object-cover" />
                          ) : (
                            <ImageIcon className="w-full h-full p-3 text-muted-foreground" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{menu.nama}</TableCell>
                      <TableCell>{menu.kategori}</TableCell>
                      <TableCell>Rp {menu.harga.toLocaleString("id-ID")}</TableCell>
                      <TableCell>
                        <Badge
                          variant={menu.tersedia ? "default" : "secondary"}
                          className="cursor-pointer"
                          onClick={() => toggleTersedia(menu)}
                        >
                          {menu.tersedia ? "Tersedia" : "Nonaktif"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => bukaFormEdit(menu)}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => handleHapus(menu.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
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
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Waktu</TableHead>
                  <TableHead>Nama</TableHead>
                  <TableHead>Kelas</TableHead>
                  <TableHead>Menu</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pesananList.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(p.created_at).toLocaleString("id-ID")}
                    </TableCell>
                    <TableCell>{p.nama_pelanggan}</TableCell>
                    <TableCell>{p.kelas}</TableCell>
                    <TableCell>
                      <ul className="text-sm space-y-0.5">
                        {p.items.map((item, i) => (
                          <li key={i}>{item.menu.nama} x{item.jumlah}</li>
                        ))}
                      </ul>
                    </TableCell>
                    <TableCell className="font-bold whitespace-nowrap">
                      Rp {p.total_harga.toLocaleString("id-ID")}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={p.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Dialog Form Menu */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Menu" : "Tambah Menu"}</DialogTitle>
            <DialogDescription>
              {editId ? "Ubah informasi menu yang sudah ada" : "Isi informasi menu baru"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Nama Menu</Label>
              <Input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder="Contoh: Mie Ayam" />
            </div>
            <div className="space-y-1.5">
              <Label>Harga (Rp)</Label>
              <Input type="number" value={form.harga} onChange={(e) => setForm({ ...form, harga: e.target.value })} placeholder="Contoh: 15000" />
            </div>
            <div className="space-y-1.5">
              <Label>Kategori</Label>
              <Input value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })} placeholder="Contoh: Makanan" />
            </div>
            <div className="space-y-1.5">
              <Label>Foto Menu</Label>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => setFotoFile(e.target.files?.[0] ?? null)} />
              <Button type="button" variant="outline" className="w-full" onClick={() => fileRef.current?.click()}>
                <ImageIcon className="w-4 h-4 mr-2" />
                {fotoFile ? fotoFile.name : "Pilih Foto"}
              </Button>
              {(fotoFile || form.foto_url) && (
                <div className="relative w-full h-32 rounded bg-muted overflow-hidden">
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
            <Button variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
            <Button onClick={handleSimpan} disabled={loadingSave}>
              {loadingSave ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}