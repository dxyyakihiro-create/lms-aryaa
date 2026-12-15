import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Semua dokumen dikirim ke dashboard dengan field "id" (bukan "_id").
// Field password tidak pernah ikut dikirim ke dashboard.
const opsi = {
  timestamps: true,
  toJSON: {
    versionKey: false,
    transform: (_doc, ret) => {
      ret.id = String(ret._id);
      delete ret._id;
      delete ret.password;
      return ret;
    },
  },
};

const wajib = (pesan) => [true, pesan];

const sudahHash = (v) => /^\$2[aby]\$/.test(String(v));
const escapeRegex = (t) => String(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Hash password otomatis saat simpan / ubah (kalau belum berbentuk hash)
function hashPassword(schema) {
  schema.pre("save", async function () {
    if (this.isModified("password") && this.password && !sudahHash(this.password)) {
      this.password = await bcrypt.hash(this.password, 10);
    }
  });
  schema.pre("findOneAndUpdate", async function () {
    const upd = this.getUpdate() || {};
    const target = upd.$set && upd.$set.password !== undefined ? upd.$set : upd;
    if (target.password && !sudahHash(target.password)) {
      target.password = await bcrypt.hash(target.password, 10);
    }
  });
}

const KelasSchema = new mongoose.Schema(
  {
    name: { type: String, required: wajib("Nama kelas wajib diisi"), trim: true },
    waliKelas: { type: String, required: wajib("Wali kelas wajib diisi"), trim: true },
    kapasitas: { type: Number, required: wajib("Kapasitas wajib diisi"), min: [1, "Kapasitas minimal 1"] },
  },
  opsi
);

const MapelSchema = new mongoose.Schema(
  {
    name: { type: String, required: wajib("Nama mata pelajaran wajib diisi"), trim: true },
    kelompok: {
      type: String,
      required: wajib("Kelompok wajib dipilih"),
      enum: ["Umum", "PPLG", "DKV", "Pemasaran", "Perhotelan", "Perkantoran", "TKJ"],
    },
    tingkat: { type: String, required: wajib("Kelas wajib dipilih"), enum: ["10", "11", "12"] },
  },
  opsi
);
MapelSchema.index({ name: 1, kelompok: 1, tingkat: 1 }, { unique: true });

const SiswaSchema = new mongoose.Schema(
  {
    name: { type: String, required: wajib("Nama siswa wajib diisi"), trim: true },
    nis: { type: String, required: wajib("NIS wajib diisi"), trim: true, unique: true },
    kelas: { type: String, required: wajib("Kelas wajib diisi"), trim: true },
    jenisKelamin: { type: String, required: wajib("Jenis kelamin wajib dipilih"), enum: ["Laki-laki", "Perempuan"] },
    status: { type: String, required: wajib("Status wajib dipilih"), enum: ["Aktif", "Nonaktif"], default: "Aktif" },
    username: { type: String, trim: true, unique: true, sparse: true },
    // email dibuat otomatis dari username kalau tidak diisi
    email: { type: String, trim: true, lowercase: true, unique: true, sparse: true },
    password: { type: String, required: wajib("Password wajib diisi") },
  },
  opsi
);
SiswaSchema.pre("validate", function () {
  if (!this.username) this.username = this.nis;
  if (!this.email && this.username) this.email = String(this.username).toLowerCase() + "@siswa.local";
});
hashPassword(SiswaSchema);

const GuruSchema = new mongoose.Schema(
  {
    name: { type: String, required: wajib("Nama guru wajib diisi"), trim: true },
    nip: { type: String, required: wajib("NIP wajib diisi"), trim: true, unique: true },
    // mapel harus ada di menu Mata Pelajaran
    mataPelajaran: {
      type: String,
      required: wajib("Mata pelajaran wajib dipilih"),
      trim: true,
      validate: {
        validator: async function (v) {
          const Mapel = mongoose.models.Mapel;
          if (!Mapel) return true;
          return !!(await Mapel.exists({ name: { $regex: new RegExp("^" + escapeRegex(v) + "$", "i") } }));
        },
        message: "Mata pelajaran tidak ada di menu Mata Pelajaran",
      },
    },
    noHp: { type: String, trim: true, default: "" },
    username: { type: String, trim: true, unique: true, sparse: true },
    password: { type: String },
  },
  opsi
);
GuruSchema.pre("validate", function () {
  if (!this.username) this.username = this.nip;
});
hashPassword(GuruSchema);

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
export const Mapel = mongoose.models.Mapel || mongoose.model("Mapel", MapelSchema, "mapel");
export const Siswa = mongoose.models.Siswa || mongoose.model("Siswa", SiswaSchema, "siswa");
export const Guru = mongoose.models.Guru || mongoose.model("Guru", GuruSchema, "guru");
export const Pengumuman = mongoose.models.Pengumuman || mongoose.model("Pengumuman", PengumumanSchema, "pengumuman");
export const User = mongoose.models.User || mongoose.model("User", UserSchema, "users");