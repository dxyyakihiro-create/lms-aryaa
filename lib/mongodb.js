import { MongoClient } from "mongodb";
import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI belum diisi di .env.local");

const g = globalThis;
if (!g._mongoPromise) {
  g._mongoPromise = new MongoClient(uri).connect();
}

// Sambungkan juga Mongoose (dipakai model kelas/siswa/guru) supaya operasi CRUD
// tidak gagal dengan "buffering timed out".
if (!g._mongoosePromise) {
  mongoose.set("strictQuery", true);
  g._mongoosePromise = mongoose.connect(uri, { dbName: "lms" });
}

export default g._mongoPromise;
export async function connectDB() {
  await g._mongoosePromise;
  return g._mongoPromise;
}
