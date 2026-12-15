"use client";

// Satu sumber data untuk guru DAN siswa.
// Disimpan di localStorage, jadi guru buat tugas -> siswa langsung lihat
// (di browser yang sama; tab lain ikut update lewat event "storage").
// Untuk beda perangkat beneran, ganti isi file ini dengan panggilan ke database/API.

import { useSyncExternalStore } from "react";

const KEY = "lms-smk-citra-negara:v1";
export const SISWA_ID = 1; // siswa yang sedang login (Arya)

const seed = () => ({
  guru: {
    id: 1,
    name: "Ahmad Fauzan",
    inisial: "AF",
    mapel: "Basis Data",
    kelasDiampu: "XII PPLG 2",
    nip: "-",
    email: "ahmad.fauzan@smkcitranegara.sch.id",
  },
  siswa: [
    { id: 1, nama: "Arya", kelas: "XII PPLG 2", nilai: 85 },
    { id: 2, nama: "Rian Saputra", kelas: "XII PPLG 2", nilai: 78 },
    { id: 3, nama: "Nadia Putri", kelas: "XII PPLG 2", nilai: 90 },
    { id: 4, nama: "Fajar Ramadhan", kelas: "XII PPLG 2", nilai: null },
  ],
  materi: [
    { id: 1, judul: "Konsep Dasar Basis Data", mapel: "Basis Data", guru: "Ahmad Fauzan", isi: "Pengertian basis data, DBMS, tabel, baris, kolom, dan kunci utama." },
    { id: 2, judul: "Normalisasi Database", mapel: "Basis Data", guru: "Ahmad Fauzan", isi: "Bentuk normal 1NF, 2NF, 3NF dan cara menghilangkan redundansi data." },
  ],
  tugas: [
    { id: 1, jenis: "tugas", judul: "Membuat ERD Toko Online", mapel: "Basis Data", due: "2026-12-18" },
    { id: 2, jenis: "tugas", judul: "Normalisasi Tabel Siswa", mapel: "Basis Data", due: "2026-12-22" },
    {
      id: 3,
      jenis: "kuis",
      judul: "Kuis Basis Data Bab 1",
      mapel: "Basis Data",
      due: "2026-12-19",
      durasi: 10,
      soal: [
        { tipe: "pg", t: "Kepanjangan ERD adalah...", o: ["Entity Relationship Diagram", "Entity Record Data", "Extended Relation Design", "Entity Relation Detail"], a: 0 },
        { tipe: "pg", t: "Kunci unik pada sebuah tabel disebut...", o: ["Foreign Key", "Primary Key", "Index Key", "Candidate Key"], a: 1 },
        { tipe: "esai", t: "Jelaskan perbedaan Primary Key dan Foreign Key beserta contohnya!" },
      ],
    },
  ],
  asesmen: [
    {
      id: 1,
      judul: "Asesmen Basis Data Bab 1",
      mapel: "Basis Data",
      durasi: 15,
      soal: [
        { tipe: "pg", teks: "Perintah SQL untuk mengambil data dari tabel adalah...", opsi: ["INSERT", "SELECT", "UPDATE", "DELETE"], kunci: 1 },
        { tipe: "pg", teks: "Kunci unik pada sebuah tabel disebut...", opsi: ["Foreign Key", "Primary Key", "Index Key", "Candidate Key"], kunci: 1 },
        { tipe: "esai", teks: "Jelaskan apa itu normalisasi dan mengapa penting!" },
      ],
    },
  ],
  penilaian: [
    { id: 1, judul: "Kuis Basis Data Bab 1", mapel: "Basis Data", jumlahSoal: 10, status: "Aktif" },
    { id: 2, judul: "Ujian Tengah Semester", mapel: "Basis Data", jumlahSoal: 20, status: "Draft" },
  ],
  pengumuman: [
    { id: 1, judul: "Jadwal Ujian Tengah Semester", content: "UTS dimulai 22 September 2026. Jadwal per kelas ada di papan pengumuman.", target: "Semua", date: "2026-09-20" },
    { id: 2, judul: "Pengumpulan Nilai Akhir", content: "Mohon semua guru menyerahkan nilai akhir sebelum 25 September 2026.", target: "Guru", date: "2026-09-02" },
  ],
  // pengumpulan siswa: { id, siswaId, siswaNama, type: 'tugas'|'kuis'|'asesmen', refId, file, hasil, at }
  submissions: [],
});

let state = null;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

function load() {
  if (state) return state;
  try {
    const raw = window.localStorage.getItem(KEY);
    state = raw ? JSON.parse(raw) : seed();
  } catch {
    state = seed();
  }
  return state;
}

function commit(next) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  emit();
}

function subscribe(cb) {
  listeners.add(cb);
  const onStorage = (e) => {
    if (e.key === KEY) {
      state = null; // data diubah tab lain, muat ulang
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

// null saat server / sebelum hydrate -> tampilkan "Memuat…"
export function useLms() {
  return useSyncExternalStore(subscribe, load, () => null);
}

// ---------- aksi guru ----------
const KOLEKSI = ["materi", "tugas", "penilaian", "pengumuman", "asesmen"];

export function simpanItem(type, mode, obj) {
  if (!KOLEKSI.includes(type)) throw new Error("Tipe data tidak dikenal");
  const s = load();
  let list;
  if (mode === "edit") {
    list = s[type].map((it) => (it.id === obj.id ? { ...it, ...obj } : it));
  } else {
    const baru = { ...obj };
    if (type === "materi") baru.guru = s.guru.name;
    if (type === "penilaian") baru.status = "Draft";
    if (type === "pengumuman") {
      baru.date = new Date().toISOString().slice(0, 10);
      list = [baru, ...s[type]];
    } else {
      list = [...s[type], baru];
    }
  }
  commit({ ...s, [type]: list });
}

export function hapusItem(type, id) {
  if (!KOLEKSI.includes(type)) throw new Error("Tipe data tidak dikenal");
  const s = load();
  const tipeSub = type === "tugas" ? ["tugas", "kuis"] : [type];
  commit({
    ...s,
    [type]: s[type].filter((it) => it.id !== id),
    submissions: s.submissions.filter((x) => !(x.refId === id && tipeSub.includes(x.type))),
  });
}

export function simpanNilaiBatch(map) {
  const s = load();
  const ids = Object.keys(map);
  if (!ids.length) return 0;
  commit({
    ...s,
    siswa: s.siswa.map((x) => (x.id in map || String(x.id) in map ? { ...x, nilai: map[x.id] ?? map[String(x.id)] } : x)),
  });
  return ids.length;
}

// ---------- aksi siswa ----------
function upsertSub(patch) {
  const s = load();
  const siswa = s.siswa.find((x) => x.id === SISWA_ID);
  const ada = s.submissions.find((x) => x.siswaId === SISWA_ID && x.type === patch.type && x.refId === patch.refId);
  const baris = { ...(ada || { id: Date.now() }), siswaId: SISWA_ID, siswaNama: siswa ? siswa.nama : "Siswa", at: new Date().toISOString(), ...patch };
  commit({
    ...s,
    submissions: ada ? s.submissions.map((x) => (x === ada ? baris : x)) : [...s.submissions, baris],
  });
}

export const kumpulFile = (type, refId, file) => upsertSub({ type, refId, file });
export const kumpulJawaban = (type, refId, hasil) => upsertSub({ type, refId, hasil });