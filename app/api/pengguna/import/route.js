// Simpan di: app/api/pengguna/import/route.js
// Sesuaikan 3 import di bawah dengan struktur project kamu.
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb"; // <- sesuaikan
import Siswa from "@/models/Siswa"; // <- sesuaikan
import Guru from "@/models/Guru"; // <- sesuaikan

const CFG = {
  siswa: { Model: Siswa, idKey: "nis", fields: ["name", "nis", "kelas", "jenisKelamin"] },
  guru: { Model: Guru, idKey: "nip", fields: ["name", "nip", "mataPelajaran", "noHp"] },
};

export async function POST(req) {
  // TODO: cek sesi admin di sini (wajib sebelum dipakai di produksi)

  const { tipe, rows } = await req.json().catch(() => ({}));
  const cfg = CFG[tipe];
  if (!cfg || !Array.isArray(rows) || rows.length === 0 || rows.length > 100) {
    return NextResponse.json({ error: "Data import tidak valid" }, { status: 400 });
  }

  await connectDB();

  // lewati yang ID-nya sudah ada di database
  const ids = rows.map((r) => String(r[cfg.idKey]).trim());
  const ada = await cfg.Model.find({ [cfg.idKey]: { $in: ids } })
    .select(cfg.idKey)
    .lean();
  const adaSet = new Set(ada.map((x) => String(x[cfg.idKey])));
  const baru = rows.filter((r) => !adaSet.has(String(r[cfg.idKey]).trim()));

  const docs = await Promise.all(
    baru.map(async (r) => {
      const doc = {};
      cfg.fields.forEach((f) => (doc[f] = String(r[f] ?? "").trim()));
      doc.username = String(r.username || r[cfg.idKey]).trim();
      doc.password = await bcrypt.hash(String(r.password), 8);
      return doc;
    })
  );

  if (docs.length) await cfg.Model.insertMany(docs, { ordered: false });

  return NextResponse.json({ inserted: docs.length, skipped: [...adaSet] });
}