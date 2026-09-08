export type Menu = {
  id: string;
  nama: string;
  harga: number;
  jenis: "makanan" | "minuman";
  foto_url: string | null;
  tersedia: boolean;
  stok: number;
  created_at: string;
  deskripsi: string | null;
  opsi?: string[];
  varian?: string[];
};

export type VarianDipilih = {
  nama: string;
  jumlah: number;
};

export type ItemKeranjang = {
  menu: Menu;
  jumlah: number;
  opsi_dipilih?: string[];
  varian_dipilih?: VarianDipilih[];
};

export type StatusPesanan = "baru" | "diproses" | "selesai";

export type Pesanan = {
  id: string;
  nama_pelanggan: string;
  kelas: string;
  nomor_wa: string;
  tempat_pengantaran: string;
  request?: string;
  items: ItemKeranjang[];
  total_harga: number;
  status: StatusPesanan;
  created_at: string;
};