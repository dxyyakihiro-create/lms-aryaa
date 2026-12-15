// Mengisi database LMS: kelas, akun demo (password: password123), dan contoh data
// yang bentuknya sama dengan desain dashboard (tugas, kuis, materi, penilaian, pengumuman).
//
//   node seed-lms.js           -> aman diulang: akun diperbarui, contoh data hanya dibuat jika kosong
//   node seed-lms.js --reset   -> HAPUS semua tugas, kuis, materi, penilaian, nilai, pengumuman,
//                                 jawaban siswa, lalu isi ulang contoh. Pakai SEKALI saat pindah ke
//                                 versi ini (data contoh lama bentuknya beda).
require("dotenv").config({ path: ".env.local" });
const { MongoClient } = require("mongodb");
const bcrypt = require("bcryptjs");

const KELAS = "XII PPLG 2";

async function main() {
  if (!process.env.MONGODB_URI) { console.error("MONGODB_URI kosong. Cek .env.local"); process.exit(1); }
  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    await client.connect();
    console.log("Konek ke Atlas: OK");
    const db = client.db("lms");
    const now = new Date();

    if (process.argv.includes("--reset")) {
      for (const c of ["tugas", "pengumpulan", "materi", "penilaian", "nilai", "pengumuman", "asesmen", "hasil"]) {
        await db.collection(c).deleteMany({});
      }
      console.log("Data contoh lama dihapus (--reset).");
    }

    await db.collection("users").deleteMany({ email: { $exists: false } });
    await db.collection("users").createIndex({ email: 1 }, { unique: true });
    await db.collection("pengumpulan").createIndex({ tugasId: 1, siswaId: 1 }, { unique: true });
    await db.collection("nilai").createIndex({ siswaId: 1, guruId: 1 }, { unique: true });

    // --- kelas ---
    await db.collection("kelas").updateOne({ nama: KELAS }, { $setOnInsert: { createdAt: now } }, { upsert: true });
    const kelasId = String((await db.collection("kelas").findOne({ nama: KELAS }))._id);

    // --- akun ---
    const hash = await bcrypt.hash("password123", 10);
    const AKUN = [
      { name: "Admin Sekolah", email: "admin@sekolah.sch.id", role: "Admin" },
      { name: "Sari Wulandari", email: "guru@sekolah.sch.id", role: "Guru", nip: "198005122006042001", mapel: "Basis Data", kelasDiampu: KELAS },
      { name: "Joko Prasetyo", email: "kurikulum@sekolah.sch.id", role: "Kurikulum" },
      { name: "Hj. Ratna Dewi", email: "kepsek@sekolah.sch.id", role: "Kepala Sekolah" },
      { name: "Ahmad Fauzi", email: "siswa@sekolah.sch.id", role: "Siswa" },
      { name: "Budi Santoso", email: "budi@sekolah.sch.id", role: "Siswa" },
      { name: "Citra Lestari", email: "citra@sekolah.sch.id", role: "Siswa" },
      { name: "Arya", email: "arya@sekolah.sch.id", role: "Siswa" },
      { name: "Rian Saputra", email: "rian@sekolah.sch.id", role: "Siswa" },
      { name: "Nadia Putri", email: "nadia@sekolah.sch.id", role: "Siswa" },
      { name: "Fajar Ramadhan", email: "fajar@sekolah.sch.id", role: "Siswa" },
    ];
    for (const a of AKUN) {
      await db.collection("users").updateOne(
        { email: a.email },
        { $set: { ...a, password: hash, kelasId: a.role === "Siswa" ? kelasId : null }, $setOnInsert: { createdAt: now } },
        { upsert: true }
      );
    }
    if (process.argv.includes("--reset")) {
      await db.collection("kelas").deleteMany({ nama: { $in: ["X RPL 1", "XI RPL 1"] } }); // sisa seed lama
    }
    console.log("Akun siap:", AKUN.length, "(7 siswa di kelas " + KELAS + ")");

    // --- contoh data (hanya jika koleksinya kosong) ---
    const user = (email) => db.collection("users").findOne({ email });
    const guru = await user("guru@sekolah.sch.id");
    const kepsek = await user("kepsek@sekolah.sch.id");
    const g = { guruId: String(guru._id), guruNama: guru.name, kelasId: null, createdAt: now };
    const kosong = async (c) => (await db.collection(c).countDocuments()) === 0;

    if (await kosong("materi")) {
      await db.collection("materi").insertMany([
        { ...g, judul: "Konsep Dasar Basis Data", mapel: "Basis Data", isi: "Pengertian basis data, DBMS, tabel, baris, kolom, dan kunci utama." },
        { ...g, judul: "Normalisasi Database", mapel: "Basis Data", isi: "Bentuk normal 1NF, 2NF, 3NF dan cara menghilangkan redundansi data." },
      ]);
    }
    if (await kosong("tugas")) {
      const r = await db.collection("tugas").insertMany([
        { ...g, jenis: "tugas", judul: "Membuat ERD Toko Online", mapel: "Basis Data", due: "9 Sep 2026" },
        { ...g, jenis: "tugas", judul: "Normalisasi Tabel Siswa", mapel: "Basis Data", due: "16 Sep 2026" },
        {
          ...g, jenis: "kuis", judul: "Kuis Basis Data Bab 1", mapel: "Basis Data", due: "12 Sep 2026", durasi: 10,
          soal: [
            { tipe: "pg", t: "Kepanjangan ERD adalah...", o: ["Entity Relationship Diagram", "Entity Record Data", "Extended Relation Design", "Entity Relation Detail"], a: 0 },
            { tipe: "pg", t: "Kunci unik pada sebuah tabel disebut...", o: ["Foreign Key", "Primary Key", "Index Key", "Candidate Key"], a: 1 },
            { tipe: "esai", t: "Jelaskan perbedaan Primary Key dan Foreign Key beserta contohnya!" },
          ],
        },
      ]);
      // dua siswa sudah mengumpulkan tugas pertama
      const tugasId = String(r.insertedIds[0]);
      for (const [email, jawaban] of [["arya@sekolah.sch.id", "ERD berisi tabel pelanggan, produk, pesanan, dan detail_pesanan."], ["rian@sekolah.sch.id", "ERD toko online: pelanggan 1-N pesanan, pesanan N-M produk."]]) {
        const s = await user(email);
        await db.collection("pengumpulan").insertOne({ tugasId, siswaId: String(s._id), siswaNama: s.name, jawaban, nilai: null, catatan: "", createdAt: now });
      }
    }
    if (await kosong("penilaian")) {
      await db.collection("penilaian").insertMany([
        { ...g, judul: "Kuis Basis Data Bab 1", mapel: "Basis Data", jumlahSoal: 10, status: "Aktif" },
        { ...g, judul: "Ujian Tengah Semester", mapel: "Basis Data", jumlahSoal: 20, status: "Draft" },
      ]);
    }
    if (await kosong("pengumuman")) {
      await db.collection("pengumuman").insertOne({
        judul: "Pengumpulan Nilai Akhir", content: "Mohon semua guru menyerahkan nilai akhir sebelum 25 September 2026.",
        target: "Guru", oleh: kepsek.name, olehRole: "Kepala Sekolah", penulisId: String(kepsek._id), createdAt: now,
      });
    }
    console.log("Seed selesai. Login demo (password: password123): guru@ / siswa@ / admin@ / kurikulum@ / kepsek@ sekolah.sch.id");
  } finally {
    await client.close();
  }
}

main().catch((e) => { console.error("GAGAL:", e.message); process.exit(1); });