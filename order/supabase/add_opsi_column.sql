-- Tambah kolom opsi pada tabel menu (jalankan di Supabase SQL Editor)
ALTER TABLE menu
ADD COLUMN IF NOT EXISTS opsi jsonb DEFAULT '[]'::jsonb;
