import { NextResponse } from "next/server";
import { connectDB } from "./mongodb";

const LABEL_UNIK = { nis: "NIS", nip: "NIP" };

// Buang field yang tidak boleh diubah dari luar
function bersihkan(body) {
  const data = { ...(body || {}) };
  for (const k of ["_id", "id", "createdAt", "updatedAt", "__v"]) delete data[k];
  return data;
}

function gagal(err) {
  if (err?.name === "ValidationError") {
    const pesan = Object.values(err.errors).map((e) => e.message).join(", ");
    return NextResponse.json({ error: pesan }, { status: 400 });
  }
  if (err?.name === "CastError") {
    return NextResponse.json({ error: "Data atau ID tidak valid" }, { status: 400 });
  }
  if (err?.code === 11000) {
    const kolom = Object.keys(err.keyPattern || {})[0];
    const label = LABEL_UNIK[kolom] || "Data";
    return NextResponse.json({ error: label + " sudah terdaftar" }, { status: 409 });
  }
  console.error(err);
  return NextResponse.json({ error: "Terjadi kesalahan di server atau database" }, { status: 500 });
}

// GET (ambil semua) dan POST (tambah)
export function listHandlers(Model) {
  return {
    async GET() {
      try {
        await connectDB();
        const data = await Model.find().sort({ createdAt: -1 });
        return NextResponse.json(data);
      } catch (err) {
        return gagal(err);
      }
    },
    async POST(request) {
      try {
        await connectDB();
        const baru = await Model.create(bersihkan(await request.json()));
        return NextResponse.json(baru, { status: 201 });
      } catch (err) {
        return gagal(err);
      }
    },
  };
}

// PUT (ubah) dan DELETE (hapus) berdasarkan id
export function itemHandlers(Model) {
  return {
    async PUT(request, { params }) {
      try {
        const { id } = await params;
        await connectDB();
        const data = await Model.findByIdAndUpdate(id, bersihkan(await request.json()), {
          new: true,
          runValidators: true,
        });
        if (!data) return NextResponse.json({ error: "Data tidak ditemukan" }, { status: 404 });
        return NextResponse.json(data);
      } catch (err) {
        return gagal(err);
      }
    },
    async DELETE(request, { params }) {
      try {
        const { id } = await params;
        await connectDB();
        const data = await Model.findByIdAndDelete(id);
        if (!data) return NextResponse.json({ error: "Data tidak ditemukan" }, { status: 404 });
        return NextResponse.json({ ok: true });
      } catch (err) {
        return gagal(err);
      }
    },
  };
}