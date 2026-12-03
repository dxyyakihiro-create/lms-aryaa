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
} from "lucide-react";
import { LOGO_URL } from "./logo";

// ---------- brand colors ----------
const BRAND = "#3B5B7A";
const BRAND_DARK = "#2C4661";
const GOLD = "#c9a227";

// ---------- data ----------
const subjectList = ["Pemrograman Web", "Matematika", "Jaringan Komputer", "Basis Data", "Bahasa Inggris"];

// Ambil dan ubah data lewat API (yang tersambung ke MongoDB)
function useCollection(endpoint) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
  }, [endpoint]);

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
                  className={inputCls + " min-h-[90px] resize-none"}
                  value={values[f.key] ?? ""}
                  onChange={(e) => handleChange(f.key, e.target.value)}
                />
              ) : (
                <input
                  type={f.type === "number" ? "number" : "text"}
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

function CrudSection({ title, subtitle, columns, fields, api, addLabel }) {
  const { data, loading, error: loadError } = api;
  const [modal, setModal] = useState(null); // { mode: 'add' | 'edit', item }
  const [deleteId, setDeleteId] = useState(null);
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");

  const openAdd = () => {
    setFormError("");
    setModal({ mode: "add", item: {} });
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
        <button
          onClick={openAdd}
          className="btn-brand flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white"
        >
          <Plus size={16} /> {addLabel}
        </button>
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

function Dashboard({ classes, students, teachers, announcements }) {
  const stats = [
    { label: "Total Guru", value: teachers.length, icon: UserCog },
    { label: "Total Siswa", value: students.length, icon: Users },
    { label: "Total Kelas", value: classes.length, icon: School },
    { label: "Mata Pelajaran", value: subjectList.length, icon: BookOpen },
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

function MataPelajaranView({ teachers }) {
  const rows = useMemo(
    () =>
      subjectList.map((subj) => ({
        subj,
        pengampu: teachers.filter((t) => t.mataPelajaran === subj).map((t) => t.name),
      })),
    [teachers]
  );

  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-800">Mata Pelajaran</h2>
      <p className="mb-5 text-sm text-slate-500">
        Daftar mata pelajaran beserta guru pengampunya. Data guru dikelola melalui menu Manajemen Guru.
      </p>
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Mata Pelajaran</th>
              <th className="px-4 py-3 font-medium">Guru Pengampu</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.subj} className={i % 2 ? "bg-white" : "bg-slate-50/40"}>
                <td className="px-4 py-3 font-medium text-slate-700">{r.subj}</td>
                <td className="px-4 py-3 text-slate-600">
                  {r.pengampu.length ? r.pengampu.join(", ") : <span className="text-slate-400">Belum ada guru</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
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

  const kelasApi = useCollection("/api/kelas");
  const siswaApi = useCollection("/api/siswa");
  const guruApi = useCollection("/api/guru");
  const pengumumanApi = useCollection("/api/pengumuman");
  const classes = kelasApi.data;
  const students = siswaApi.data;
  const teachers = guruApi.data;
  const announcements = pengumumanApi.data;

  if (!loggedIn) return <LoginScreen onLogin={() => setLoggedIn(true)} />;

  const nav = [
    { key: "dashboard", label: "Dashboard", icon: LayoutGrid },
    { key: "kelas", label: "Manajemen Kelas", icon: School },
    { key: "siswa", label: "Manajemen Siswa", icon: Users },
    { key: "guru", label: "Manajemen Guru", icon: UserCog },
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
          <Dashboard classes={classes} students={students} teachers={teachers} announcements={announcements} />
        )}

        {page === "kelas" && (
          <CrudSection
            title="Manajemen Kelas"
            subtitle="Kelola data kelas yang ada di sekolah."
            addLabel="Tambah Kelas"
            columns={[
              { key: "name", label: "Nama Kelas" },
              { key: "waliKelas", label: "Wali Kelas" },
              { key: "kapasitas", label: "Kapasitas" },
            ]}
            fields={[
              { key: "name", label: "Nama Kelas" },
              { key: "waliKelas", label: "Wali Kelas" },
              { key: "kapasitas", label: "Kapasitas", type: "number" },
            ]}
            api={kelasApi}
          />
        )}

        {page === "siswa" && (
          <CrudSection
            title="Manajemen Siswa"
            subtitle="Kelola data siswa terdaftar."
            addLabel="Tambah Siswa"
            columns={[
              { key: "name", label: "Nama Siswa" },
              { key: "nis", label: "NIS" },
              { key: "kelas", label: "Kelas" },
              { key: "jenisKelamin", label: "Jenis Kelamin" },
            ]}
            fields={[
              { key: "name", label: "Nama Siswa" },
              { key: "nis", label: "NIS" },
              { key: "kelas", label: "Kelas", type: "select", options: classes.map((c) => c.name) },
              { key: "jenisKelamin", label: "Jenis Kelamin", type: "select", options: ["Laki-laki", "Perempuan"] },
            ]}
            api={siswaApi}
          />
        )}

        {page === "guru" && (
          <CrudSection
            title="Manajemen Guru"
            subtitle="Kelola data guru dan mata pelajaran yang diampu."
            addLabel="Tambah Guru"
            columns={[
              { key: "name", label: "Nama Guru" },
              { key: "nip", label: "NIP" },
              { key: "mataPelajaran", label: "Mata Pelajaran" },
              { key: "noHp", label: "No. HP" },
            ]}
            fields={[
              { key: "name", label: "Nama Guru" },
              { key: "nip", label: "NIP" },
              { key: "mataPelajaran", label: "Mata Pelajaran", type: "select", options: subjectList },
              { key: "noHp", label: "No. HP" },
            ]}
            api={guruApi}
          />
        )}

        {page === "mapel" && <MataPelajaranView teachers={teachers} />}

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
              { key: "title", label: "Judul" },
              { key: "content", label: "Isi Pengumuman", type: "textarea" },
              { key: "target", label: "Target", type: "select", options: ["Semua", "Guru", "Siswa"] },
              { key: "date", label: "Tanggal (YYYY-MM-DD)" },
            ]}
            api={pengumumanApi}
          />
        )}
      </main>
    </div>
  );
}