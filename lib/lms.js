// Helper SERVER untuk semua route API (login, register, /api/lms, dll).
// Catatan: file ini pernah ter-timpa isi lib/lmsStore.js (library client),
// sehingga API crash 500. Versi server-nya dibuat ulang di sini.
// Kode data client tetap di lib/lmsStore.js.

import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import mongo from "./mongodb";

const DB_NAME = "lms";
const COOKIE = "lms_session";
const SECRET = process.env.SESSION_SECRET || "lms-sekolah-secret";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Jalankan handler, ubah error jadi respons JSON yang rapi
export async function run(fn) {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("API ERROR:", err);
    return NextResponse.json({ error: "Terjadi kesalahan di server" }, { status: 500 });
  }
}

// Baca body JSON dengan aman
export async function body(req) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}

// Koneksi database (dipakai bareng lib/mongodb.js supaya cuma satu koneksi)
export async function getDb() {
  const client = await mongo;
  return client.db(DB_NAME);
}

// ---------- sesi (cookie ditandatangani HMAC, tidak bisa dipalsukan) ----------
function tanda(value) {
  return crypto.createHmac("sha256", SECRET).update(value).digest("base64url");
}

function buatToken(sesi) {
  const payload = Buffer.from(JSON.stringify(sesi)).toString("base64url");
  return payload + "." + tanda(payload);
}

function bacaToken(token) {
  if (!token) return null;
  const dot = token.lastIndexOf(".");
  if (dot < 1) return null;
  const payload = token.slice(0, dot);
  if (tanda(payload) !== token.slice(dot + 1)) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

export function setSessionCookie(res, user) {
  res.cookies.set(COOKIE, buatToken({ id: String(user._id), role: user.role }), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearSessionCookie(res) {
  res.cookies.set(COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  return NextResponse.json({ ok: true }, { headers: res.headers });
}

// Ambil user yang sedang login dari cookie. Lempar 401 kalau tidak valid.
export async function requireUser(req) {
  const sesi = bacaToken(req.cookies?.get?.(COOKIE)?.value);
  if (!sesi?.id) throw new HttpError(401, "Sesi tidak valid. Silakan login lagi.");
  const db = await getDb();
  const user = await db.collection("users").findOne({ _id: toId(sesi.id) });
  if (!user) throw new HttpError(401, "Akun tidak ditemukan. Silakan login lagi.");
  return { id: String(user._id), name: user.name, email: user.email, role: user.role, kelasId: user.kelasId || null };
}

// ---------- koleksi /api/lms ----------
const KOLEKSI = ["pengumuman", "tugas", "materi", "asesmen", "pengumpulan", "hasil", "users", "kelas"];

function toId(id) {
  try {
    return new ObjectId(String(id));
  } catch {
    throw new HttpError(400, "ID tidak valid.");
  }
}

function cekResource(resource) {
  if (!KOLEKSI.includes(resource)) throw new HttpError(404, "Resource tidak dikenal.");
}

export async function list(req, resource) {
  cekResource(resource);
  const db = await getDb();
  const user = await requireUser(req);
  const col = db.collection(resource === "users" ? "users" : resource);
  let data = await col.find().sort({ createdAt: -1, _id: -1 }).limit(500).toArray();
  // Siswa hanya melihat datanya sendiri untuk pengumpulan/hasil
  if (user.role === "Siswa" && (resource === "pengumpulan" || resource === "hasil")) {
    data = data.filter((x) => String(x.userId ?? x.siswaId ?? x.user) === user.id || x.email === user.email);
  }
  // Jangan bocorkan password
  return data.map(({ password, ...x }) => ({ ...x, id: String(x._id) }));
}

export async function stats(req) {
  await requireUser(req);
  const db = await getDb();
  const hitung = async (nama) => db.collection(nama).countDocuments();
  const [users, materi, tugas, asesmen, pengumpulan, pengumuman, kelas] = await Promise.all([
    hitung("users"), hitung("materi"), hitung("tugas"), hitung("asesmen"), hitung("pengumpulan"), hitung("pengumuman"), hitung("kelas"),
  ]);
  return { users, materi, tugas, asesmen, pengumpulan, pengumuman, kelas };
}

export async function create(req, resource, data) {
  cekResource(resource);
  const db = await getDb();
  const user = await requireUser(req);
  const col = db.collection(resource === "users" ? "users" : resource);
  const doc = {
    ...(data || {}),
    userId: user.id,
    userName: user.name,
    createdAt: new Date(),
  };
  // buang field _id palsu dari klien
  delete doc.id;
  delete doc._id;
  const r = await col.insertOne(doc);
  return { id: String(r.insertedId), ...doc };
}

export async function update(req, resource, id, data) {
  cekResource(resource);
  const db = await getDb();
  await requireUser(req);
  const col = db.collection(resource === "users" ? "users" : resource);
  const doc = { ...(data || {}) };
  delete doc.id;
  delete doc._id;
  delete doc.createdAt;
  // Password pengguna selalu di-hash (dipakai admin lewat panel Pengguna)
  if (typeof doc.password === "string" && doc.password && !/^[.$]/.test(doc.password)) {
    try {
      const bcrypt = (await import("bcryptjs")).default;
      doc.password = await bcrypt.hash(doc.password, 10);
    } catch {}
  }
  const r = await col.findOneAndUpdate({ _id: toId(id) }, { $set: doc }, { returnDocument: "after" });
  const hasil = r?.value ?? r; // beda bentuk antar versi driver
  if (!hasil) throw new HttpError(404, "Data tidak ditemukan.");
  const { password, ...x } = hasil;
  return { id: String(x._id), ...x };
}

export async function remove(req, resource, id) {
  cekResource(resource);
  const db = await getDb();
  await requireUser(req);
  const col = db.collection(resource === "users" ? "users" : resource);
  const r = await col.deleteOne({ _id: toId(id) });
  if (!r.deletedCount) throw new HttpError(404, "Data tidak ditemukan.");
  return { ok: true };
}
