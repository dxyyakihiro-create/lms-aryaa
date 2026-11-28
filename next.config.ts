import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Catatan: drive E: di komputer ini berformat FAT32, sehingga Turbopack
  // tidak bisa membuat junction point di .next. Jika build gagal dengan
  // "failed to create junction point", pindahkan projek ke drive NTFS (C:/D:)
  // atau jalankan "npm run dev" yang tidak memerlukan junction tersebut.
};

export default nextConfig;
