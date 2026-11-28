import mongoose from "mongoose";

// Semua dokumen dikirim ke dashboard dengan field "id" (bukan "_id")
const opsi = {
  timestamps: true,
  toJSON: {
    versionKey: false,
    transform: (_doc, ret) => {
      ret.id = String(ret._id);
      delete ret._id;
      return ret;
    },
  },
};

const wajib = (pesan) => [true, pesan];

const KelasSchema = new mongoose.Schema(
  {
    name: { type: String, required: wajib("Nama kelas wajib diisi"), trim: true },
    waliKelas: { type: String, required: wajib("Wali kelas wajib diisi"), trim: true },
    kapasitas: { type: Number, required: wajib("Kapasitas wajib diisi"), min: [1, "Kapasitas minimal 1"] },
  },
  opsi
);

const SiswaSchema = new mongoose.Schema(
  {
    name: { type: String, required: wajib("Nama siswa wajib diisi"), trim: true },
    nis: { type: String, required: wajib("NIS wajib diisi"), trim: true, unique: true },
    kelas: { type: String, required: wajib("Kelas wajib dipilih"), trim: true },
    jenisKelamin: { type: String, required: wajib("Jenis kelamin wajib dipilih"), enum: ["Laki-laki", "Perempuan"] },
  },
  opsi
);

const GuruSchema = new mongoose.Schema(
  {
    name: { type: String, required: wajib("Nama guru wajib diisi"), trim: true },
    nip: { type: String, required: wajib("NIP wajib diisi"), trim: true, unique: true },
    mataPelajaran: { type: String, required: wajib("Mata pelajaran wajib dipilih"), trim: true },
    noHp: { type: String, trim: true, default: "" },
  },
  opsi
);

const PengumumanSchema = new mongoose.Schema(
  {
    title: { type: String, required: wajib("Judul wajib diisi"), trim: true },
    content: { type: String, required: wajib("Isi pengumuman wajib diisi"), trim: true },
    target: { type: String, required: wajib("Target wajib dipilih"), enum: ["Semua", "Guru", "Siswa"] },
    date: { type: String, required: wajib("Tanggal wajib diisi"), trim: true },
  },
  opsi
);

// Akun login. Password disimpan sebagai hash bcrypt (jangan plain text).
const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: wajib("Nama wajib diisi"), trim: true },
    email: { type: String, required: wajib("Email wajib diisi"), trim: true, lowercase: true, unique: true },
    password: { type: String, required: wajib("Password wajib diisi") },
    role: { type: String, required: wajib("Peran wajib dipilih"), enum: ["Admin", "Guru", "Siswa", "Kepala Sekolah", "Kurikulum"] },
  },
  opsi
);

// argumen ketiga = nama collection di MongoDB
export const Kelas = mongoose.models.Kelas || mongoose.model("Kelas", KelasSchema, "kelas");
export const Siswa = mongoose.models.Siswa || mongoose.model("Siswa", SiswaSchema, "siswa");
export const Guru = mongoose.models.Guru || mongoose.model("Guru", GuruSchema, "guru");
export const Pengumuman = mongoose.models.Pengumuman || mongoose.model("Pengumuman", PengumumanSchema, "pengumuman");
export const User = mongoose.models.User || mongoose.model("User", UserSchema, "users");