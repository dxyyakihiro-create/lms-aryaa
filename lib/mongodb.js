import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI belum diisi di .env.local");

const g = globalThis;
if (!g._mongoPromise) {
  g._mongoPromise = new MongoClient(uri).connect();
}

export default g._mongoPromise;