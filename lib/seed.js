require("dotenv").config({ path: ".env.local" });
const { MongoClient } = require("mongodb");
const bcrypt = require("bcryptjs");

const AKUN = [
  { name: "Admin Sekolah", email: "admin@sekolah.sch.id", role: "Admin" },
  { name: "Sari Wulandari", email: "guru@sekolah.sch.id", role: "Guru" },
  { name: "Ahmad Fauzi", email: "siswa@sekolah.sch.id", role: "Siswa" },
  { name: "Joko Prasetyo", email: "kurikulum@sekolah.sch.id", role: "Kurikulum" },
  { name: "Hj. Ratna Dewi", email: "kepsek@sekolah.sch.id", role: "Kepala Sekolah" },
];

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI kosong. Cek .env.local");
    process.exit(1);
  }
  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    await client.connect();
    const users = client.db("lms").collection("users");

    // Hapus dokumen lama tanpa email (sisa percobaan setup.js)
    await users.deleteMany({ email: { $exists: false } });
    await users.createIndex({ email: 1 }, { unique: true });

    const hash = await bcrypt.hash("password123", 10);
    for (const a of AKUN) {
      await users.updateOne(
        { email: a.email },
        { $set: { ...a, password: hash }, $setOnInsert: { createdAt: new Date() } },
        { upsert: true }
      );
    }
    console.log("Seed selesai:", AKUN.length, "akun");
  } finally {
    await client.close();
  }
}

main().catch((e) => { console.error("GAGAL:", e.message); process.exit(1); });