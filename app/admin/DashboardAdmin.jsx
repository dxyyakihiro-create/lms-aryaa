"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutGrid,
  School,
  Users,
  UserCog,
  BookOpen,
  Megaphone,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  Upload,
  Download,
  FileSpreadsheet,
} from "lucide-react";
import { LOGO_URL } from "./logo";

// ---------- brand colors ----------
const BRAND = "#3B5B7A";
const BRAND_DARK = "#2C4661";
const GOLD = "#c9a227";

// ---------- data ----------
// Kelompok mapel: Umum (mapel standar) + jurusan
const KELOMPOK = ["Umum", "PPLG", "DKV", "Pemasaran", "Perhotelan", "Perkantoran", "TKJ"];
const TINGKAT = ["10", "11", "12"];
const TINGKAT_LABEL = { "10": "X (10)", "11": "XI (11)", "12": "XII (12)" };

// Mapel standar (kelompok Umum) per kelas. Bisa diedit/dihapus setelah ditambahkan.
const MAPEL_STANDAR = {
  "10": [
    "Pendidikan Agama dan Budi Pekerti",
    "Pendidikan Pancasila",
    "Bahasa Indonesia",
    "Matematika",
    "Bahasa Inggris",
    "PJOK",
    "Sejarah",
    "Seni Budaya",
    "Informatika",
    "Projek IPAS",
    "Muatan Lokal",
  ],
  "11": [
    "Pendidikan Agama dan Budi Pekerti",
    "Pendidikan Pancasila",
    "Bahasa Indonesia",
    "Matematika",
    "Bahasa Inggris",
    "PJOK",
    "Sejarah",
    "Projek Kreatif dan Kewirausahaan",
    "Muatan Lokal",
  ],
  "12": [
    "Pendidikan Agama dan Budi Pekerti",
    "Pendidikan Pancasila",
    "Bahasa Indonesia",
    "Matematika",
    "Bahasa Inggris",
    "PJOK",
    "Projek Kreatif dan Kewirausahaan",
    "Praktik Kerja Lapangan",
  ],
};

// Konfigurasi per tipe pengguna
const TIPE = {
  siswa: {
    label: "Siswa",
    idKey: "nis",
    idLabel: "NIS",
    headers: ["Nama", "NIS", "Kelas", "Jenis Kelamin"],
  },
  guru: {
    label: "Guru",
    idKey: "nip",
    idLabel: "NIP",
    headers: ["Nama", "NIP", "Mata Pelajaran", "No HP"],
  },
};
const BATCH = 50; // jumlah baris per request saat import (hash password butuh waktu)

// ---------- helper ----------
const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
function randomPassword(len = 8) {
  const arr = new Uint32Array(len);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => CHARS[n % CHARS.length]).join("");
}
const norm = (s) => String(s ?? "").trim();
const normKey = (k) => String(k).toLowerCase().replace(/[^a-z]/g, "");

function normJK(v) {
  const s = norm(v).toLowerCase().replace(/[^a-z]/g, "");
  if (["l", "laki", "lakilaki", "pria"].includes(s)) return "Laki-laki";
  if (["p", "perempuan", "wanita"].includes(s)) return "Perempuan";
  return "";
}

// Validasi input form (tambah / edit satu per satu)
function cekWajib(tipe, values, existing, allUsers, mapelNames, editingId) {
  const cfg = TIPE[tipe];
  if (!norm(values.name)) throw new Error("Nama wajib diisi");
  const id = norm(values[cfg.idKey]);
  if (!id) throw new Error(`${cfg.idLabel} wajib diisi`);
  if (existing.some((x) => norm(x[cfg.idKey]) === id && x.id !== editingId))
    throw new Error(`${cfg.idLabel} ${id} sudah terdaftar`);
  const uname = norm(values.username) || id;
  if (allUsers.some((x) => norm(x.username) === uname && x.id !== editingId))
    throw new Error(`Username ${uname} sudah dipakai`);
  if (tipe === "siswa") {
    if (!norm(values.kelas)) throw new Error("Kelas wajib diisi");
    if (!norm(values.jenisKelamin)) throw new Error("Jenis kelamin wajib dipilih");
  } else {
    if (mapelNames.length === 0)
      throw new Error("Belum ada mata pelajaran. Tambah dulu di menu Mata Pelajaran.");
    if (!mapelNames.includes(norm(values.mataPelajaran)))
      throw new Error("Pilih mata pelajaran dari daftar di menu Mata Pelajaran");
  }
}

// Validasi baris hasil baca file Excel/CSV
function validasiBaris(tipe, raw, existing, mapelNames) {
  const cfg = TIPE[tipe];
  const mapelMap = new Map(mapelNames.map((s) => [s.toLowerCase(), s]));
  const sudah = new Set(existing.map((x) => norm(x[cfg.idKey])));
  const dalamFile = new Set();

  return raw.map((r0, i) => {
    const r = {};
    Object.keys(r0).forEach((k) => {
      r[normKey(k)] = norm(r0[k]);
    });
    const errors = [];
    let data;

    if (tipe === "siswa") {
      const jk = normJK(r.jeniskelamin);
      data = { name: r.nama, nis: r.nis, kelas: r.kelas, jenisKelamin: jk || r.jeniskelamin };
      if (!r.nama) errors.push("Nama kosong");
      if (!r.nis) errors.push("NIS kosong");
      if (!r.kelas) errors.push("Kelas kosong");
      if (!jk) errors.push("Jenis kelamin harus Laki-laki / Perempuan");
    } else {
      const mapel = mapelMap.get((r.matapelajaran || "").toLowerCase());
      data = { name: r.nama, nip: r.nip, mataPelajaran: mapel || r.matapelajaran, noHp: r.nohp || "" };
      if (!r.nama) errors.push("Nama kosong");
      if (!r.nip) errors.push("NIP kosong");
      if (!r.matapelajaran) errors.push("Mata pelajaran kosong");
      else if (!mapel) errors.push(`Mapel "${r.matapelajaran}" tidak ada di menu Mata Pelajaran`);
    }

    const id = data[cfg.idKey];
    if (id) {
      if (sudah.has(id)) errors.push(`${cfg.idLabel} sudah terdaftar`);
      else if (dalamFile.has(id)) errors.push(`${cfg.idLabel} dobel di file`);
      dalamFile.add(id);
    }
    return { no: i + 2, data, errors }; // +2: baris 1 itu header
  });
}

// Ambil dan ubah data lewat API (yang tersambung ke MongoDB)
function useCollection(endpoint) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let batal = false;
    fetch(endpoint)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("status " + r.status))))
      .then((j) => {
        if (!batal) setData(j);
      })
      .catch(() => {
        if (!batal) setError("Gagal memuat data. Cek koneksi database lalu refresh halaman.");
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });
    return () => {
      batal = true;
    };
  }, [endpoint, tick]);

  const kirim = async (url, method, body) => {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "Gagal menyimpan data");
    return json;
  };

  return {
    data,
    loading,
    error,
    reload: () => setTick((t) => t + 1),
    create: async (values) => {
      const baru = await kirim(endpoint, "POST", values);
      setData((d) => [baru, ...d]);
    },
    update: async (id, values) => {
      const hasil = await kirim(endpoint + "/" + id, "PUT", values);
      setData((d) => d.map((x) => (x.id === id ? hasil : x)));
    },
    remove: async (id) => {
      await kirim(endpoint + "/" + id, "DELETE");
      setData((d) => d.filter((x) => x.id !== id));
    },
  };
}

// ---------- small ui atoms ----------
function Field({ label, children }) {
  return (
    <label className="block mb-3">
      <span className="block text-xs font-medium text-slate-500 mb-1">{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#c9a227]/60 focus:border-[#c9a227]";

function FormModal({ title, fields, initialValues, onCancel, onSubmit, error, saving }) {
  const [values, setValues] = useState(initialValues || {});

  const handleChange = (key, val) => setValues((v) => ({ ...v, [key]: val }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="font-semibold text-slate-800">{title}</h3>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>
        <div className="px-5 py-4">
          {fields.map((f) => (
            <Field label={f.label} key={f.key}>
              {f.type === "select" ? (
                <select
                  className={inputCls}
                  value={values[f.key] ?? ""}
                  onChange={(e) => handleChange(f.key, e.target.value)}
                >
                  <option value="" disabled>
                    Pilih {f.label.toLowerCase()}
                  </option>
                  {f.options.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              ) : f.type === "textarea" ? (
                <textarea
                  placeholder={f.placeholder}
                  className={inputCls + " min-h-[90px] resize-none"}
                  value={values[f.key] ?? ""}
                  onChange={(e) => handleChange(f.key, e.target.value)}
                />
              ) : (
                <input
                  type={f.type === "number" ? "number" : "text"}
                  placeholder={f.placeholder}
                  className={inputCls}
                  value={values[f.key] ?? ""}
                  onChange={(e) => handleChange(f.key, e.target.value)}
                />
              )}
            </Field>
          ))}
        </div>
        {error && <p className="px-5 pb-3 text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">
          <button
            onClick={onCancel}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Batal
          </button>
          <button
            onClick={() => onSubmit(values)}
            disabled={saving}
            className="btn-brand rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
}

function CrudSection({ title, subtitle, columns, fields, api, addLabel, extraButtons, addDefaults }) {
  const { data, loading, error: loadError } = api;
  const [modal, setModal] = useState(null); // { mode: 'add' | 'edit', item }
  const [deleteId, setDeleteId] = useState(null);
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");

  const openAdd = () => {
    setFormError("");
    setModal({ mode: "add", item: addDefaults ? addDefaults() : {} });
  };
  const openEdit = (item) => {
    setFormError("");
    setModal({ mode: "edit", item });
  };

  // pencarian: cocokkan kata kunci ke semua kolom yang tampil di tabel
  const keyword = query.trim().toLowerCase();
  const shown = keyword
    ? data.filter((row) => columns.some((c) => String(row[c.key] ?? "").toLowerCase().includes(keyword)))
    : data;

  const handleSubmit = async (values) => {
    const payload = {};
    fields.forEach((f) => {
      payload[f.key] = values[f.key] ?? "";
    });
    setSaving(true);
    setFormError("");
    try {
      if (modal.mode === "add") await api.create(payload);
      else await api.update(modal.item.id, payload);
      setModal(null);
    } catch (e) {
      setFormError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await api.remove(deleteId);
      setActionError("");
    } catch (e) {
      setActionError(e.message);
    }
    setDeleteId(null);
  };

  return (
    <div>
      <div className="mb-5 flex items-start justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">{title}</h2>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          {extraButtons}
          <button
            onClick={openAdd}
            className="btn-brand flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white"
          >
            <Plus size={16} /> {addLabel}
          </button>
        </div>
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Cari ${title.replace("Manajemen ", "").toLowerCase()}...`}
          className={inputCls + " bg-white pl-9 pr-9"}
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
            title="Hapus pencarian"
          >
            <X size={14} />
          </button>
        )}
      </div>
      {(loadError || actionError) && (
        <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{loadError || actionError}</p>
      )}
      {keyword && !loading && (
        <p className="mb-2 text-xs text-slate-400">
          {shown.length} dari {data.length} data
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className="px-4 py-3 font-medium">
                  {c.label}
                </th>
              ))}
              <th className="px-4 py-3 font-medium text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-slate-400">
                  Memuat data...
                </td>
              </tr>
            )}
            {!loading && shown.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-slate-400">
                  {keyword
                    ? `Tidak ada data yang cocok dengan "${query.trim()}".`
                    : `Belum ada data. Klik "${addLabel}" untuk menambahkan.`}
                </td>
              </tr>
            )}
            {shown.map((row, i) => (
              <tr key={row.id} className={i % 2 ? "bg-white" : "bg-slate-50/40"}>
                {columns.map((c) => (
                  <td key={c.key} className="px-4 py-3 text-slate-700">
                    {row[c.key]}
                  </td>
                ))}
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => openEdit(row)}
                      className="hover-text-brand rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
                      title="Edit"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => setDeleteId(row.id)}
                      className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      title="Hapus"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <FormModal
          title={modal.mode === "add" ? addLabel : `Edit ${title}`}
          fields={fields}
          initialValues={modal.item}
          onCancel={() => setModal(null)}
          onSubmit={handleSubmit}
          error={formError}
          saving={saving}
        />
      )}

      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <h3 className="font-semibold text-slate-800">Hapus data ini?</h3>
            <p className="mt-1 text-sm text-slate-500">Tindakan ini tidak bisa dibatalkan.</p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setDeleteId(null)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- Import massal Excel / CSV ----------
function ImportModal({ tipe, existing, mapelNames, onClose, onFinished }) {
  const cfg = TIPE[tipe];
  const [step, setStep] = useState("pilih"); // pilih | preview | proses | selesai
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState([]);
  const [progress, setProgress] = useState(0);
  const [hasil, setHasil] = useState(null); // { berhasil, dilewati, akun }
  const [error, setError] = useState("");

  const valid = rows.filter((r) => r.errors.length === 0);
  const bermasalah = rows.filter((r) => r.errors.length > 0);

  const downloadTemplate = async () => {
    const XLSX = await import("xlsx");
    const contoh =
      tipe === "siswa"
        ? ["Budi Santoso", "2024001", "X RPL 1", "Laki-laki"]
        : ["Siti Aminah", "198001012005012001", (mapelNames[0] || "Matematika"), "081234567890"];
    const ws = XLSX.utils.aoa_to_sheet([cfg.headers, contoh]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    if (tipe === "guru") {
      const daftar = XLSX.utils.aoa_to_sheet([["Daftar Mata Pelajaran (isi kolom Mata Pelajaran dengan salah satu ini)"], ...mapelNames.map((m) => [m])]);
      XLSX.utils.book_append_sheet(wb, daftar, "Daftar Mapel");
    }
    XLSX.writeFile(wb, `template-${tipe}.xlsx`);
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setFileName(file.name);
    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const raw = XLSX.utils.sheet_to_json(ws, { defval: "", raw: false });
      if (raw.length === 0) throw new Error("File kosong atau header tidak terbaca.");
      if (raw.length > 3000) throw new Error("Maksimal 3000 baris per file.");
      setRows(validasiBaris(tipe, raw, existing, mapelNames));
      setStep("preview");
    } catch (err) {
      setError(err.message || "File tidak bisa dibaca.");
    }
  };

  const downloadAkun = async (akun) => {
    const XLSX = await import("xlsx");
    const kolom3 = tipe === "siswa" ? "Kelas" : "Mata Pelajaran";
    const aoa = [
      ["Nama", "Username", "Password", kolom3],
      ...akun.map((a) => [a.name, a.username, a.password, tipe === "siswa" ? a.kelas : a.mataPelajaran]),
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), "Akun");
    XLSX.writeFile(wb, `akun-${tipe}.xlsx`);
  };

  const mulaiImport = async () => {
    setStep("proses");
    setProgress(0);
    setError("");
    const akun = valid.map((r) => ({
      ...r.data,
      username: r.data[cfg.idKey],
      password: randomPassword(),
    }));
    const dilewati = new Set();
    let berhasil = 0;
    try {
      for (let i = 0; i < akun.length; i += BATCH) {
        const chunk = akun.slice(i, i + BATCH);
        const res = await fetch("/api/pengguna/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tipe, rows: chunk }),
        });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(j.error || "Import gagal di tengah jalan");
        berhasil += j.inserted ?? 0;
        (j.skipped || []).forEach((id) => dilewati.add(String(id)));
        setProgress(Math.min(100, Math.round(((i + chunk.length) / akun.length) * 100)));
      }
    } catch (err) {
      setError(err.message);
    }
    const akunBerhasil = akun.filter((a) => !dilewati.has(String(a[cfg.idKey])));
    setHasil({ berhasil, dilewati: dilewati.size, akun: akunBerhasil });
    setStep("selesai");
    onFinished();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="font-semibold text-slate-800">Import {cfg.label} dari Excel / CSV</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          {step === "pilih" && (
            <div>
              <ol className="mb-4 list-decimal space-y-1 pl-5 text-sm text-slate-600">
                <li>Download template, isi datanya (kolom: {cfg.headers.join(", ")}).</li>
                {tipe === "siswa" && <li>Kelas diisi langsung di kolom Kelas (contoh: X RPL 1).</li>}
                <li>
                  Kolom {cfg.idLabel} format Text biar angka 0 di depan tidak hilang. Username otomatis ={" "}
                  {cfg.idLabel}, password dibuat acak.
                </li>
                <li>Upload file, cek preview, lalu import.</li>
              </ol>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={downloadTemplate}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Download size={16} /> Download Template
                </button>
                <label className="btn-brand flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white">
                  <FileSpreadsheet size={16} /> Pilih File
                  <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleFile} />
                </label>
              </div>
            </div>
          )}

          {step === "preview" && (
            <div>
              <p className="mb-3 text-sm text-slate-600">
                File: <span className="font-medium">{fileName}</span>
              </p>
              <div className="mb-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 p-3">
                  <div className="text-2xl font-semibold text-slate-800">{valid.length}</div>
                  <div className="text-xs text-slate-500">Baris siap diimport</div>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <div className="text-2xl font-semibold text-red-600">{bermasalah.length}</div>
                  <div className="text-xs text-slate-500">Baris bermasalah (dilewati)</div>
                </div>
              </div>
              {bermasalah.length > 0 && (
                <div className="max-h-56 overflow-y-auto rounded-xl border border-red-100 bg-red-50/50 p-3 text-sm">
                  <p className="mb-2 font-medium text-red-700">Perbaiki di file lalu upload ulang, atau lanjut tanpa baris ini:</p>
                  <ul className="space-y-1 text-red-700">
                    {bermasalah.slice(0, 100).map((r) => (
                      <li key={r.no}>
                        Baris {r.no}: {r.errors.join(", ")}
                      </li>
                    ))}
                    {bermasalah.length > 100 && <li>...dan {bermasalah.length - 100} baris lain.</li>}
                  </ul>
                </div>
              )}
            </div>
          )}

          {step === "proses" && (
            <div className="py-6">
              <p className="mb-3 text-sm text-slate-600">Mengimport data, jangan tutup halaman ini...</p>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="bg-brand h-full transition-all" style={{ width: progress + "%" }} />
              </div>
              <p className="mt-2 text-right text-xs text-slate-400">{progress}%</p>
            </div>
          )}

          {step === "selesai" && hasil && (
            <div>
              <p className="text-sm text-slate-700">
                <span className="font-semibold">{hasil.berhasil}</span> {cfg.label.toLowerCase()} berhasil ditambahkan
                {hasil.dilewati > 0 && `, ${hasil.dilewati} dilewati karena ${cfg.idLabel} sudah ada`}.
              </p>
              {hasil.akun.length > 0 && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                  Download daftar akun sekarang. Password disimpan dalam bentuk terenkripsi, jadi
                  <b> tidak bisa dilihat lagi</b> setelah jendela ini ditutup.
                </div>
              )}
              {hasil.akun.length > 0 && (
                <button
                  onClick={() => downloadAkun(hasil.akun)}
                  className="btn-brand mt-3 flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white"
                >
                  <Download size={16} /> Download Daftar Akun
                </button>
              )}
            </div>
          )}

          {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">
          {step === "preview" && (
            <>
              <button
                onClick={() => {
                  setRows([]);
                  setStep("pilih");
                }}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Ganti File
              </button>
              <button
                onClick={mulaiImport}
                disabled={valid.length === 0}
                className="btn-brand flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                <Upload size={16} /> Import {valid.length} {cfg.label}
              </button>
            </>
          )}
          {(step === "pilih" || step === "selesai") && (
            <button
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Tutup
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------- Manajemen Pengguna (siswa + guru digabung) ----------
function PenggunaView({ siswaApi, guruApi, mapelNames }) {
  const [tab, setTab] = useState("siswa");
  const [importOpen, setImportOpen] = useState(false);
  const [kredensial, setKredensial] = useState(null);

  const cfg = TIPE[tab];
  const rawApi = tab === "siswa" ? siswaApi : guruApi;

  // bungkus API: validasi + username/password otomatis saat tambah
  const allUsers = [...siswaApi.data, ...guruApi.data];
  const akunFields = [
    { key: "username", label: "Username", placeholder: "Kosongkan = sama dengan " + cfg.idLabel },
    { key: "password", label: "Password", placeholder: "Minimal 6 karakter (edit: kosongkan jika tidak diganti)" },
  ];

  const api = {
    ...rawApi,
    create: async (values) => {
      cekWajib(tab, values, rawApi.data, allUsers, mapelNames);
      const username = norm(values.username) || norm(values[cfg.idKey]);
      const password = norm(values.password);
      if (!password) throw new Error("Password wajib diisi");
      if (password.length < 6) throw new Error("Password minimal 6 karakter");
      await rawApi.create({ ...values, username, password });
      setKredensial({ nama: values.name, username, password });
    },
    update: async (id, values) => {
      cekWajib(tab, values, rawApi.data, allUsers, mapelNames, id);
      const payload = { ...values };
      payload.username = norm(payload.username) || norm(values[cfg.idKey]);
      if (!norm(payload.password)) delete payload.password;
      else if (norm(payload.password).length < 6) throw new Error("Password minimal 6 karakter");
      await rawApi.update(id, payload);
    },
  };

  const tabCls = (k) =>
    `rounded-full px-4 py-1.5 text-sm font-medium transition ${
      tab === k ? "bg-brand text-white" : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
    }`;

  const importBtn = (
    <button
      onClick={() => setImportOpen(true)}
      className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
    >
      <Upload size={16} /> Import Excel
    </button>
  );

  return (
    <div>
      <div className="mb-5 flex gap-2">
        <button className={tabCls("siswa")} onClick={() => setTab("siswa")}>
          Siswa ({siswaApi.data.length})
        </button>
        <button className={tabCls("guru")} onClick={() => setTab("guru")}>
          Guru ({guruApi.data.length})
        </button>
      </div>

      {tab === "siswa" ? (
        <CrudSection
          key="siswa"
          title="Manajemen Siswa"
          subtitle="Kelola data siswa sekaligus akun loginnya."
          addLabel="Tambah Siswa"
          extraButtons={importBtn}
          columns={[
            { key: "name", label: "Nama Siswa" },
            { key: "nis", label: "NIS" },
            { key: "kelas", label: "Kelas" },
            { key: "jenisKelamin", label: "Jenis Kelamin" },
            { key: "username", label: "Username" },
          ]}
          fields={[
            { key: "name", label: "Nama Siswa", placeholder: "Contoh: Budi Santoso" },
            { key: "nis", label: "NIS", placeholder: "Contoh: 2024001" },
            { key: "kelas", label: "Kelas", placeholder: "Contoh: X RPL 1" },
            { key: "jenisKelamin", label: "Jenis Kelamin", type: "select", options: ["Laki-laki", "Perempuan"] },
            ...akunFields,
          ]}
          api={api}
        />
      ) : (
        <CrudSection
          key="guru"
          title="Manajemen Guru"
          subtitle="Kelola data guru sekaligus akun loginnya."
          addLabel="Tambah Guru"
          extraButtons={importBtn}
          columns={[
            { key: "name", label: "Nama Guru" },
            { key: "nip", label: "NIP" },
            { key: "mataPelajaran", label: "Mata Pelajaran" },
            { key: "noHp", label: "No. HP" },
            { key: "username", label: "Username" },
          ]}
          fields={[
            { key: "name", label: "Nama Guru", placeholder: "Contoh: Siti Aminah, S.Pd" },
            { key: "nip", label: "NIP", placeholder: "Contoh: 198001012005012001" },
            { key: "mataPelajaran", label: "Mata Pelajaran", type: "select", options: mapelNames },
            { key: "noHp", label: "No. HP", placeholder: "Contoh: 081234567890" },
            ...akunFields,
          ]}
          api={api}
        />
      )}

      {importOpen && (
        <ImportModal
          tipe={tab}
          existing={rawApi.data}
          mapelNames={mapelNames}
          onClose={() => setImportOpen(false)}
          onFinished={() => rawApi.reload()}
        />
      )}

      {kredensial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <h3 className="font-semibold text-slate-800">Akun berhasil dibuat</h3>
            <p className="mt-1 text-sm text-slate-500">{kredensial.nama}</p>
            <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3 text-sm">
              <div>
                <span className="text-slate-500">Username: </span>
                <span className="font-mono font-medium text-slate-800">{kredensial.username}</span>
              </div>
              <div>
                <span className="text-slate-500">Password: </span>
                <span className="font-mono font-medium text-slate-800">{kredensial.password}</span>
              </div>
            </div>
            <p className="mt-2 text-xs text-amber-700">Catat sekarang, password tidak bisa dilihat lagi nanti.</p>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setKredensial(null)}
                className="btn-brand rounded-lg px-4 py-2 text-sm font-medium text-white"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Dashboard({ classes, students, teachers, announcements, mapelCount }) {
  const stats = [
    { label: "Total Guru", value: teachers.length, icon: UserCog },
    { label: "Total Siswa", value: students.length, icon: Users },
    { label: "Total Kelas", value: classes.length, icon: School },
    { label: "Mata Pelajaran", value: mapelCount, icon: BookOpen },
  ];

  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-800">Ringkasan</h2>
      <p className="mb-6 text-sm text-slate-500">Gambaran umum data akademik SMK Citra Negara.</p>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="bg-brand-soft text-brand mb-3 flex h-9 w-9 items-center justify-center rounded-lg">
              <s.icon size={18} />
            </div>
            <div className="text-2xl font-semibold text-slate-800">{s.value}</div>
            <div className="text-xs text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">Pengumuman Terbaru</h3>
        <div className="space-y-2">
          {announcements.slice(0, 3).map((a) => (
            <div key={a.id} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#c9a227]/15 text-[#a9821b]">
                <Megaphone size={15} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-800">{a.title}</p>
                  <span className="text-xs text-slate-400">{a.date}</span>
                </div>
                <p className="mt-0.5 text-sm text-slate-500">{a.content}</p>
                <span className="mt-1 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">
                  Target: {a.target}
                </span>
              </div>
            </div>
          ))}
          {announcements.length === 0 && (
            <p className="text-sm text-slate-400">Belum ada pengumuman.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function MataPelajaranView({ mapelApi, teachers }) {
  const [fKelompok, setFKelompok] = useState("Semua");
  const [fTingkat, setFTingkat] = useState("Semua");
  const [standarOpen, setStandarOpen] = useState(false);
  const [standarProses, setStandarProses] = useState(false);
  const [standarMsg, setStandarMsg] = useState("");

  // tambah semua mapel standar sekaligus (yang sudah ada dilewati)
  const isiStandar = async () => {
    setStandarProses(true);
    setStandarMsg("");
    let ok = 0;
    let lewat = 0;
    try {
      for (const t of TINGKAT) {
        for (const name of MAPEL_STANDAR[t]) {
          const sudahAda = mapelApi.data.some(
            (m) => m.kelompok === "Umum" && String(m.tingkat) === t && norm(m.name).toLowerCase() === name.toLowerCase()
          );
          if (sudahAda) {
            lewat++;
            continue;
          }
          await mapelApi.create({ name, kelompok: "Umum", tingkat: t });
          ok++;
        }
      }
      setStandarMsg(`Selesai: ${ok} mapel ditambahkan${lewat ? `, ${lewat} sudah ada (dilewati)` : ""}.`);
    } catch (e) {
      setStandarMsg(`Gagal: ${e.message} (${ok} mapel sudah masuk)`);
    }
    setStandarProses(false);
  };

  // urut: kelompok -> tingkat -> nama, plus guru pengampu & label kelas
  const rows = useMemo(
    () =>
      [...mapelApi.data]
        .sort(
          (a, b) =>
            KELOMPOK.indexOf(a.kelompok) - KELOMPOK.indexOf(b.kelompok) ||
            String(a.tingkat).localeCompare(String(b.tingkat)) ||
            String(a.name).localeCompare(String(b.name))
        )
        .map((m) => ({
          ...m,
          kelasLabel: TINGKAT_LABEL[m.tingkat] || m.tingkat,
          pengampu:
            teachers
              .filter((t) => norm(t.mataPelajaran) === norm(m.name))
              .map((t) => t.name)
              .join(", ") || "Belum ada guru",
        })),
    [mapelApi.data, teachers]
  );

  const tersaring = rows.filter(
    (m) => (fKelompok === "Semua" || m.kelompok === fKelompok) && (fTingkat === "Semua" || m.tingkat === fTingkat)
  );

  const api = {
    ...mapelApi,
    data: tersaring,
    create: async (values) => {
      cekMapel(values, mapelApi.data);
      await mapelApi.create({ ...values, name: norm(values.name) });
    },
    update: async (id, values) => {
      cekMapel(values, mapelApi.data, id);
      await mapelApi.update(id, { ...values, name: norm(values.name) });
    },
  };

  const pill = (aktif) =>
    `rounded-full px-3 py-1 text-xs font-medium transition ${
      aktif ? "bg-brand text-white" : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
    }`;

  return (
    <div>
      <div className="mb-4 space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 w-14 text-xs text-slate-400">Kelas</span>
          {["Semua", ...TINGKAT].map((t) => (
            <button key={t} className={pill(fTingkat === t)} onClick={() => setFTingkat(t)}>
              {t === "Semua" ? "Semua" : "Kelas " + t}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 w-14 text-xs text-slate-400">Kelompok</span>
          {["Semua", ...KELOMPOK].map((k) => (
            <button key={k} className={pill(fKelompok === k)} onClick={() => setFKelompok(k)}>
              {k}
            </button>
          ))}
        </div>
      </div>

      <CrudSection
        title="Mata Pelajaran"
        subtitle="Mapel umum (standar) dan mapel per jurusan, dipisah per kelas. Guru hanya bisa dipilihkan mapel dari daftar ini."
        addLabel="Tambah Mapel"
        extraButtons={
          <button
            onClick={() => {
              setStandarMsg("");
              setStandarOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <BookOpen size={16} /> Isi Mapel Standar
          </button>
        }
        columns={[
          { key: "name", label: "Mata Pelajaran" },
          { key: "kelompok", label: "Kelompok" },
          { key: "kelasLabel", label: "Kelas" },
          { key: "pengampu", label: "Guru Pengampu" },
        ]}
        fields={[
          { key: "name", label: "Nama Mata Pelajaran", placeholder: "Contoh: Dasar-dasar Pemrograman" },
          { key: "kelompok", label: "Kelompok (Umum / Jurusan)", type: "select", options: KELOMPOK },
          { key: "tingkat", label: "Untuk Kelas", type: "select", options: TINGKAT },
        ]}
        api={api}
      />

      {standarOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
          <div className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h3 className="font-semibold text-slate-800">Isi Mapel Standar</h3>
              <button
                onClick={() => setStandarOpen(false)}
                disabled={standarProses}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-4 text-sm text-slate-600">
              <p className="mb-3">
                Menambahkan mapel standar (kelompok <b>Umum</b>) untuk kelas 10, 11, dan 12. Yang sudah ada dilewati,
                dan semuanya masih bisa kamu edit atau hapus.
              </p>
              {TINGKAT.map((t) => (
                <div key={t} className="mb-3">
                  <p className="mb-1 font-medium text-slate-800">Kelas {t}</p>
                  <p className="text-xs leading-relaxed text-slate-500">{MAPEL_STANDAR[t].join(", ")}</p>
                </div>
              ))}
              {standarMsg && (
                <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">{standarMsg}</p>
              )}
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">
              <button
                onClick={() => setStandarOpen(false)}
                disabled={standarProses}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Tutup
              </button>
              <button
                onClick={isiStandar}
                disabled={standarProses}
                className="btn-brand rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                {standarProses ? "Menambahkan..." : "Tambahkan Semua"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function cekMapel(values, existing, editingId) {
  if (!norm(values.name)) throw new Error("Nama mata pelajaran wajib diisi");
  if (!norm(values.kelompok)) throw new Error("Kelompok wajib dipilih");
  if (!norm(values.tingkat)) throw new Error("Kelas wajib dipilih");
  const dobel = existing.some(
    (m) =>
      m.id !== editingId &&
      norm(m.name).toLowerCase() === norm(values.name).toLowerCase() &&
      m.kelompok === values.kelompok &&
      String(m.tingkat) === String(values.tingkat)
  );
  if (dobel) throw new Error("Mapel ini sudah ada untuk kelompok dan kelas yang sama");
}

function LoginScreen({ onLogin }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#243b52]">
      <style>{`
        .bg-brand { background-color: ${BRAND}; }
        .text-brand { color: ${BRAND}; }
        .bg-brand-soft { background-color: ${BRAND}1A; }
        .btn-brand { background-color: ${BRAND}; }
        .btn-brand:hover { background-color: ${BRAND_DARK}; }
      `}</style>
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-2xl">
        <img src={LOGO_URL} alt="Logo SMK Citra Negara" className="mx-auto mb-4 h-16 w-16 object-contain" />
        <h1 className="text-lg font-semibold text-slate-800">LMS SMK Citra Negara</h1>
        <p className="mt-1 mb-6 text-sm text-slate-500">Anda telah keluar. Masuk kembali untuk melanjutkan.</p>
        <input className={inputCls + " mb-3"} placeholder="Username" disabled value="admin" />
        <input className={inputCls + " mb-5"} placeholder="Password" type="password" disabled value="••••••••" />
        <button
          onClick={onLogin}
          className="btn-brand w-full rounded-lg py-2.5 text-sm font-medium text-white"
        >
          Masuk sebagai Admin
        </button>
      </div>
    </div>
  );
}

export default function DashboardAdmin() {
  const [page, setPage] = useState("dashboard");
  const [loggedIn, setLoggedIn] = useState(true);
  const router = useRouter();

  const siswaApi = useCollection("/api/siswa");
  const guruApi = useCollection("/api/guru");
  const pengumumanApi = useCollection("/api/pengumuman");
  const mapelApi = useCollection("/api/mapel");
  const students = siswaApi.data;
  const teachers = guruApi.data;
  const announcements = pengumumanApi.data;
  // nama mapel unik (dipakai untuk pilihan mapel guru)
  const mapelNames = [...new Set(mapelApi.data.map((m) => norm(m.name)).filter(Boolean))].sort();
  // daftar kelas diambil dari data siswa (tanpa menu Manajemen Kelas)
  const classes = [...new Set(students.map((x) => norm(x.kelas)).filter(Boolean))];

  if (!loggedIn) return <LoginScreen onLogin={() => setLoggedIn(true)} />;

  const nav = [
    { key: "dashboard", label: "Dashboard", icon: LayoutGrid },
    { key: "pengguna", label: "Manajemen Pengguna", icon: Users },
    { key: "mapel", label: "Mata Pelajaran", icon: BookOpen },
    { key: "pengumuman", label: "Pengumuman", icon: Megaphone },
  ];

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans">
      <style>{`
        .bg-brand { background-color: ${BRAND}; }
        .text-brand { color: ${BRAND}; }
        .bg-brand-soft { background-color: ${BRAND}1A; }
        .bg-gold { background-color: ${GOLD}; }
        .btn-brand { background-color: ${BRAND}; }
        .btn-brand:hover { background-color: ${BRAND_DARK}; }
        .hover-text-brand:hover { color: ${BRAND}; }
      `}</style>
      {/* Sidebar */}
      <aside className="bg-brand flex w-60 shrink-0 flex-col text-white">
        <div className="flex items-center gap-2 border-b border-white/10 px-5 py-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white p-1.5">
            <img src={LOGO_URL} alt="Logo SMK Citra Negara" className="h-full w-full object-contain" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold">LMS</p>
            <p className="text-[10px] text-white/70">SMK CITRA NEGARA</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 px-4 py-5">
          {nav.map((n) => {
            const active = page === n.key;
            return (
              <button
                key={n.key}
                onClick={() => setPage(n.key)}
                className={`flex w-full items-center gap-2.5 rounded-full px-4 py-2 text-sm transition ${
                  active ? "bg-white text-brand font-medium" : "text-white/90 hover:bg-white/10"
                }`}
              >
                <n.icon size={16} />
                {n.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 px-4 py-5">
          <button
            onClick={() => {
              setLoggedIn(false);
              router.push("/");
            }}
            className="flex w-full items-center gap-2.5 rounded-full px-4 py-2 text-sm text-red-300 hover:bg-white/10"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto p-8">
        <p className="mb-4 text-xs font-medium tracking-wide text-slate-400">DASBORD ADMIN</p>

        {page === "dashboard" && (
          <Dashboard
            classes={classes}
            students={students}
            teachers={teachers}
            announcements={announcements}
            mapelCount={mapelNames.length}
          />
        )}

        {page === "pengguna" && <PenggunaView siswaApi={siswaApi} guruApi={guruApi} mapelNames={mapelNames} />}

        {page === "mapel" && <MataPelajaranView mapelApi={mapelApi} teachers={teachers} />}

        {page === "pengumuman" && (
          <CrudSection
            title="Pengumuman"
            subtitle="Buat dan kelola pengumuman untuk guru dan/atau siswa."
            addLabel="Buat Pengumuman"
            columns={[
              { key: "title", label: "Judul" },
              { key: "target", label: "Target" },
              { key: "date", label: "Tanggal" },
            ]}
            fields={[
              { key: "title", label: "Judul", placeholder: "Contoh: Libur Semester Ganjil" },
              { key: "content", label: "Isi Pengumuman", type: "textarea", placeholder: "Tulis isi pengumuman di sini..." },
              { key: "target", label: "Target", type: "select", options: ["Semua", "Guru", "Siswa"] },
              { key: "date", label: "Tanggal (YYYY-MM-DD)", placeholder: "Contoh: 2026-12-20" },
            ]}
            api={pengumumanApi}
          />
        )}
      </main>
    </div>
  );
}