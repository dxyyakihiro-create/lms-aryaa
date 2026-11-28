import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import "./lib/env.js";
import { connectDB } from "./lib/mongodb.js";
import { Kelas, Siswa, Guru, Pengumuman, User } from "./models/index.js";

// Akun login demo. Password disimpan sebagai hash bcrypt.
const PASSWORD_DEMO = "password123";
const akun = [
  { name: "Admin Sekolah", email: "admin@sekolah.sch.id", role: "Admin" },
  { name: "Sari Wulandari", email: "guru@sekolah.sch.id", role: "Guru" },
  { name: "Ahmad Fauzi", email: "siswa@sekolah.sch.id", role: "Siswa" },
  { name: "Hj. Ratna Dewi", email: "kepsek@sekolah.sch.id", role: "Kepala Sekolah" },
  { name: "Joko Prasetyo", email: "kurikulum@sekolah.sch.id", role: "Kurikulum" },
];

const data = {
  kelas: [
    { name: "X IPA 1", waliKelas: "Bu Sari Wulandari", kapasitas: 32 },
    { name: "X IPA 2", waliKelas: "Pak Budi Santoso", kapasitas: 30 },
    { name: "XI IPS 1", waliKelas: "Bu Rina Marlina", kapasitas: 28 },
    { name: "XII IPA 1", waliKelas: "Pak Andi Nugraha", kapasitas: 34 },
  ],
  siswa: [
    { name: "Ahmad Fauzi", nis: "2401001", kelas: "X IPA 1", jenisKelamin: "Laki-laki" },
    { name: "Siti Rahma", nis: "2401002", kelas: "X IPA 1", jenisKelamin: "Perempuan" },
    { name: "Budi Pratama", nis: "2401003", kelas: "X IPA 2", jenisKelamin: "Laki-laki" },
    { name: "Dewi Lestari", nis: "2401004", kelas: "XI IPS 1", jenisKelamin: "Perempuan" },
    { name: "Rizky Ramadhan", nis: "2401005", kelas: "XII IPA 1", jenisKelamin: "Laki-laki" },
    { name: "Nabila Putri", nis: "2401006", kelas: "XII IPA 1", jenisKelamin: "Perempuan" },
  ],
  guru: [
    { name: "Sari Wulandari", nip: "19850101", mataPelajaran: "Matematika", noHp: "081234567890" },
    { name: "Budi Santoso", nip: "19870202", mataPelajaran: "Fisika", noHp: "081234567891" },
    { name: "Rina Marlina", nip: "19900303", mataPelajaran: "Bahasa Indonesia", noHp: "081234567892" },
    { name: "Andi Nugraha", nip: "19820404", mataPelajaran: "Biologi", noHp: "081234567893" },
  ],
  pengumuman: [
    { title: "Ujian Mid Semester", content: "Ujian mid semester dimulai tanggal 15 Desember 2026. Mohon siswa mempersiapkan diri.", target: "Semua", date: "2026-12-01" },
    { title: "Rapat Wali Kelas", content: "Rapat wali kelas dilaksanakan hari Sabtu pukul 09.00 di ruang guru.", target: "Guru", date: "2026-12-05" },
    { title: "Ekstrakurikuler", content: "Pendaftaran ekstrakurikuler semester genap dibuka sampai akhir bulan.", target: "Siswa", date: "2026-12-10" },
  ],
};

async function seed() {
  await connectDB();
  console.log("Terhubung ke MongoDB, mulai seed...");

  for (const [nama, Model] of [["kelas", Kelas], ["siswa", Siswa], ["guru", Guru], ["pengumuman", Pengumuman]]) {
    const count = await Model.countDocuments();
    if (count > 0) {
      console.log(`- ${nama}: sudah ada ${count} dokumen, dilewati.`);
      continue;
    }
    await Model.insertMany(data[nama]);
    console.log(`- ${nama}: ${data[nama].length} dokumen dimasukkan.`);
  }

  // Akun login (email sudah ada → dilewati)
  const hash = await bcrypt.hash(PASSWORD_DEMO, 10);
  for (const a of akun) {
    const ada = await User.findOne({ email: a.email });
    if (ada) { console.log(`- akun ${a.email}: sudah ada, dilewati.`); continue; }
    await User.create({ ...a, password: hash });
    console.log(`- akun ${a.email} dibuat (password: ${PASSWORD_DEMO}).`);
  }

  await mongoose.disconnect();
  console.log("Selesai! Login demo: admin@sekolah.sch.id / password123");
}

seed().catch((err) => {
  console.error("Gagal seed:", err.message);
  process.exit(1);
});
