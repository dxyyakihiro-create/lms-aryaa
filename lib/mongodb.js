import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI belum diisi. Buat file .env.local lalu isi connection string MongoDB.");
}

// Simpan koneksi di global biar tidak membuka koneksi baru tiap kode di-reload.
let cached = global._mongooseCache;
if (!cached) cached = global._mongooseCache = { conn: null, promise: null };

export async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false }).catch((err) => {
      cached.promise = null; // supaya bisa dicoba lagi kalau gagal
      throw err;
    });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}