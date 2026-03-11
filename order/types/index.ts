export type Kategori = {
  id: string;
  nama: string;
  created_at: string;
};

export type Menu = {
  id: string;
  nama: string;
  harga: number;
  kategori: string;
  jenis: "makanan" | "minuman";
  foto_url: string | null;
  tersedia: boolean;
  stok: number;
  created_at: string;
};

export type ItemKeranjang = {
  menu: Menu;
  jumlah: number;
};

export type StatusPesanan = "baru" | "diproses" | "selesai";

export type Pesanan = {
  id: string;
  nama_pelanggan: string;
  kelas: string;
  nomor_wa: string;
  tempat_pengantaran: string;
  items: ItemKeranjang[];
  total_harga: number;
  status: StatusPesanan;
  created_at: string;
};