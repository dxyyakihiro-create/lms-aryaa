"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LOGO_URL from "../../lib/logo";
import { useGuruData } from "./useGuruData";

const PAGES = [
  ["home", "Dashboard", "grid"],
  ["materi", "Materi", "book"],
  ["tugas", "Tugas", "file"],
  ["kuis", "Kuis", "clipboard"],
  ["penilaian", "Penilaian", "clipboard"],
  ["asesmen", "Asesmen", "check"],
  ["nilai", "Nilai", "list"],
  ["pengumuman", "Pengumuman", "megaphone"],
  ["profil", "Profil", "user"],
];

function NavIcon({ name }) {
  const common = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  switch (name) {
    case "grid":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      );
    case "book":
      return (
        <svg {...common}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
        </svg>
      );
    case "file":
      return (
        <svg {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6" />
          <path d="M9 15l2-2 4 4" />
        </svg>
      );
    case "clipboard":
      return (
        <svg {...common}>
          <rect x="8" y="2" width="8" height="4" rx="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <path d="M9 12h6M9 16h6" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      );
    case "list":
      return (
        <svg {...common}>
          <line x1="8" y1="6" x2="21" y2="6" />
          <line x1="8" y1="12" x2="21" y2="12" />
          <line x1="8" y1="18" x2="21" y2="18" />
          <line x1="3" y1="6" x2="3.01" y2="6" />
          <line x1="3" y1="12" x2="3.01" y2="12" />
          <line x1="3" y1="18" x2="3.01" y2="18" />
        </svg>
      );
    case "megaphone":
      return (
        <svg {...common}>
          <path d="M3 11v2a2 2 0 0 0 2 2h1l4 4v-5" />
          <path d="M3 11l15-5v16l-15-5v-6Z" />
          <path d="M21 9v6" />
        </svg>
      );
    case "user":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 4-7 8-7s8 3 8 7" />
        </svg>
      );
    default:
      return null;
  }
}

const FORMS = {
  materi: { title: "Tambah Materi", fields: [["judul", "Judul Materi", "text"], ["mapel", "Mata Pelajaran", "text"], ["isi", "Isi Ringkas", "textarea"]] },
  tugas: { title: "Tambah Tugas", fields: [["judul", "Judul Tugas", "text"], ["mapel", "Mata Pelajaran", "text"], ["due", "Tenggat", "date"]] },
  penilaian: { title: "Tambah Penilaian", fields: [["judul", "Judul Penilaian", "text"], ["mapel", "Mata Pelajaran", "text"], ["jumlahSoal", "Jumlah Soal", "number"]] },
  pengumuman: { title: "Buat Pengumuman", fields: [["judul", "Judul", "text"], ["content", "Isi Pengumuman", "textarea"], ["target", "Target (Semua/Siswa/Guru)", "text"]] },
};

function Row({ left, right }) {
  return (
    <div className="row">
      <div>{left}</div>
      <div className="acts">{right}</div>
    </div>
  );
}

function AddFormModal({ type, mode, item, onClose, onSubmit }) {
  const f = FORMS[type];
  const [values, setValues] = useState(item || {});

  const handleChange = (k, v) => setValues((s) => ({ ...s, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    const obj = mode === "edit" ? { ...item } : { id: Date.now() };
    f.fields.forEach(([k, , t]) => {
      const raw = values[k] ?? (mode === "edit" ? item[k] : "");
      obj[k] = t === "number" ? Number(raw || 0) : raw || "";
    });
    onSubmit(type, mode, obj);
  };

  return (
    <div className="modal">
      <div className="box">
        <h3>{mode === "edit" ? f.title.replace("Tambah", "Edit").replace("Buat", "Edit") : f.title}</h3>
        <form onSubmit={submit}>
          {f.fields.map(([k, l, t]) => (
            <label className="field" key={k}>
              <span>{l}</span>
              {t === "textarea" ? (
                <textarea defaultValue={item?.[k] || ""} onChange={(e) => handleChange(k, e.target.value)} />
              ) : (
                <input type={t} defaultValue={item?.[k] ?? ""} onChange={(e) => handleChange(k, e.target.value)} />
              )}
            </label>
          ))}
          <div className="acts" style={{ justifyContent: "flex-end" }}>
            <button type="button" className="btn" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn p">
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const kosongAsesmen = () => ({ tipe: "pg", teks: "", opsi: ["", "", "", ""], kunci: 0 });
const kosongEsaiAsesmen = () => ({ tipe: "esai", teks: "" });
const kosongPg = () => ({ tipe: "pg", t: "", o: ["", "", "", ""], a: 0 });
const kosongEsai = () => ({ tipe: "esai", t: "" });
const ringkasTugas = (t) => {
  const kalendar = (d) => { const x = new Date(d); return isNaN(x) ? d : x.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }); };
  let r = t.mapel + " \u00B7 tenggat " + kalendar(t.due);
  if (t.jenis === "kuis") {
    const q = t.soal || [];
    const pg = q.filter((x) => x.tipe === "pg").length;
    const es = q.length - pg;
    r += " \u00B7 " + t.durasi + " menit \u00B7 " + pg + " PG" + (es ? " + " + es + " esai" : "");
  }
  return r;
};

function TugasBuilderModal({ mode, item, jenisAwal, onClose, onSubmit }) {
  const edit = mode === "edit";
  const [jenis, setJenis] = useState(edit ? item.jenis || "tugas" : jenisAwal || "tugas");
  const [judul, setJudul] = useState(edit ? item.judul : "");
  const [mapel, setMapel] = useState(edit ? item.mapel : "Basis Data");
  const [due, setDue] = useState(edit ? item.due : "");
  const [durasi, setDurasi] = useState(edit && item.durasi ? item.durasi : 10);
  const [soal, setSoal] = useState(edit && item.soal ? item.soal.map((q) => ({ ...q, o: q.o ? [...q.o] : undefined })) : [kosongPg()]);
  const [error, setError] = useState("");
  const kuis = jenis === "kuis";

  const ubahSoal = (i, patch) => setSoal((l) => l.map((q, n) => (n === i ? { ...q, ...patch } : q)));
  const ubahOpsi = (i, j, v) => setSoal((l) => l.map((q, n) => (n === i ? { ...q, o: q.o.map((x, k) => (k === j ? v : x)) } : q)));
  const hapusSoal = (i) => setSoal((l) => l.filter((_, n) => n !== i));

  const simpan = (e) => {
    e.preventDefault();
    if (!judul.trim()) return setError(kuis ? "Judul kuis wajib diisi." : "Judul tugas wajib diisi.");
    if (!mapel.trim()) return setError("Mata pelajaran wajib diisi.");
    if (!due.trim()) return setError("Tanggal wajib diisi.");
    const data = { id: edit ? item.id : Date.now(), jenis, judul: judul.trim(), mapel: mapel.trim(), due: due.trim() };
    if (kuis) {
      const dur = Number(durasi);
      if (!dur || dur < 1) return setError("Durasi minimal 1 menit.");
      if (!soal.length) return setError("Tambahkan minimal 1 soal.");
      for (let i = 0; i < soal.length; i++) {
        const q = soal[i];
        if (!q.t.trim()) return setError("Soal " + (i + 1) + " belum ditulis.");
        if (q.tipe === "pg" && q.o.some((o) => !o.trim())) return setError("Semua pilihan pada soal " + (i + 1) + " harus diisi.");
      }
      data.durasi = dur;
      data.soal = soal;
    }
    onSubmit("tugas", mode, data);
  };

  return (
    <div className="modal">
      <div className="box qb">
        <h3>{edit ? (kuis ? "Edit Kuis" : "Edit Tugas") : kuis ? "Tambah Kuis" : "Tambah Tugas"}</h3>
        <form onSubmit={simpan}>
          <label className="field">
            <span>Jenis</span>
            <select value={jenis} disabled={edit} onChange={(e) => { setJenis(e.target.value); setError(""); }}>
              <option value="tugas">Tugas (siswa upload file)</option>
              <option value="kuis">Kuis (soal PG dan esai, ada batas waktu)</option>
            </select>
          </label>
          <label className="field">
            <span>{kuis ? "Judul Kuis" : "Judul Tugas"}</span>
            <input value={judul} onChange={(e) => { setJudul(e.target.value); setError(""); }} placeholder={kuis ? "mis. Kuis Basis Data Bab 2" : "mis. Membuat ERD Toko Online"} />
          </label>
          <div className="grid2">
            <label className="field">
              <span>Mata Pelajaran</span>
              <input value={mapel} onChange={(e) => setMapel(e.target.value)} />
            </label>
            <label className="field">
              <span>Tanggal</span>
              <input type="date" value={due} onChange={(e) => { setDue(e.target.value); setError(""); }} />
            </label>
          </div>

          {kuis && (
            <>
              <label className="field">
                <span>Durasi pengerjaan (menit)</span>
                <input type="number" min="1" value={durasi} onChange={(e) => setDurasi(e.target.value)} />
              </label>

              <p className="mu" style={{ margin: "6px 0" }}>Soal ({soal.length})</p>
              {soal.map((q, i) => (
                <div className="qcard" key={i}>
                  <div className="qhead">
                    <span>Soal {i + 1} &middot; {q.tipe === "pg" ? "Pilihan ganda" : "Esai"}</span>
                    <button type="button" className="btn" onClick={() => hapusSoal(i)}>Hapus soal</button>
                  </div>
                  <textarea className="qtext" value={q.t} onChange={(e) => { ubahSoal(i, { t: e.target.value }); setError(""); }} placeholder="Tulis pertanyaan..." />
                  {q.tipe === "pg" && (
                    <>
                      {q.o.map((o, j) => (
                        <div className="qopt" key={j}>
                          <input type="radio" name={"kunci" + i} checked={q.a === j} onChange={() => ubahSoal(i, { a: j })} title="Tandai sebagai jawaban benar" />
                          <span className="mu">{"ABCD"[j]}</span>
                          <input type="text" value={o} onChange={(e) => { ubahOpsi(i, j, e.target.value); setError(""); }} placeholder={"Pilihan " + "ABCD"[j]} />
                        </div>
                      ))}
                      <p className="mu" style={{ margin: "6px 0 0" }}>Pilih bulatan di kiri untuk menandai jawaban yang benar.</p>
                    </>
                  )}
                </div>
              ))}
              <div className="acts" style={{ justifyContent: "flex-start" }}>
                <button type="button" className="btn" onClick={() => setSoal((l) => [...l, kosongPg()])}>+ Soal Pilihan Ganda</button>
                <button type="button" className="btn" onClick={() => setSoal((l) => [...l, kosongEsai()])}>+ Soal Esai</button>
              </div>
            </>
          )}

          {error && <p className="qerr">{error}</p>}
          <div className="acts" style={{ marginTop: 14 }}>
            <button type="button" className="btn" onClick={onClose}>Batal</button>
            <button type="submit" className="btn p">{kuis ? "Simpan Kuis" : "Simpan Tugas"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const ringkasAsesmen = (a) => {
  const q = a.soal || [];
  const pg = q.filter((x) => x.tipe !== "esai").length;
  const es = q.length - pg;
  return (a.mapel || "Umum") + " · " + pg + " PG" + (es ? " + " + es + " esai" : "") + (a.durasi ? " · " + a.durasi + " menit" : " · tanpa batas waktu");
};

function AsesmenBuilderModal({ mode, item, onClose, onSubmit }) {
  const edit = mode === "edit";
  const [judul, setJudul] = useState(edit ? item.judul : "");
  const [mapel, setMapel] = useState(edit ? item.mapel : "Basis Data");
  const [durasi, setDurasi] = useState(edit && item.durasi ? item.durasi : 0);
  const [soal, setSoal] = useState(
    edit && item.soal ? item.soal.map((q) => (q.opsi ? { ...q, opsi: [...q.opsi] } : q)) : [kosongAsesmen()]
  );
  const [error, setError] = useState("");

  const ubahSoal = (i, patch) => setSoal((l) => l.map((q, n) => (n === i ? { ...q, ...patch } : q)));
  const ubahOpsi = (i, j, v) => setSoal((l) => l.map((q, n) => (n === i ? { ...q, opsi: q.opsi.map((x, k) => (k === j ? v : x)) } : q)));
  const hapusSoal = (i) => setSoal((l) => l.filter((_, n) => n !== i));

  const simpan = (e) => {
    e.preventDefault();
    if (!judul.trim()) return setError("Judul asesmen wajib diisi.");
    if (!mapel.trim()) return setError("Mata pelajaran wajib diisi.");
    const dur = Number(durasi) || 0;
    if (dur < 0 || dur > 300) return setError("Durasi harus 0-300 menit (0 = tanpa batas waktu).");
    if (!soal.length) return setError("Tambahkan minimal 1 soal.");
    for (let i = 0; i < soal.length; i++) {
      const q = soal[i];
      if (!q.teks.trim()) return setError("Pertanyaan soal " + (i + 1) + " belum ditulis.");
      if (q.tipe === "pg" && q.opsi.some((o) => !o.trim())) return setError("Semua pilihan pada soal " + (i + 1) + " harus diisi.");
    }
    onSubmit("asesmen", mode, { id: edit ? item.id : Date.now(), judul: judul.trim(), mapel: mapel.trim(), durasi: dur, soal });
  };

  return (
    <div className="modal">
      <div className="box qb">
        <h3>{edit ? "Edit Asesmen" : "Buat Asesmen"}</h3>
        <form onSubmit={simpan}>
          <label className="field">
            <span>Judul Asesmen</span>
            <input value={judul} onChange={(e) => { setJudul(e.target.value); setError(""); }} placeholder="mis. Asesmen Basis Data Bab 1" />
          </label>
          <div className="grid2">
            <label className="field">
              <span>Mata Pelajaran</span>
              <input value={mapel} onChange={(e) => { setMapel(e.target.value); setError(""); }} />
            </label>
            <label className="field">
              <span>Durasi pengerjaan (menit, 0 = tanpa batas)</span>
              <input type="number" min="0" max="300" value={durasi} onChange={(e) => { setDurasi(e.target.value); setError(""); }} />
            </label>
          </div>

          <p className="mu" style={{ margin: "6px 0" }}>Soal ({soal.length})</p>
          {soal.map((q, i) => (
            <div className="qcard" key={i}>
              <div className="qhead">
                <span>Soal {i + 1} · {q.tipe === "esai" ? "Esai" : "Pilihan ganda"}</span>
                <button type="button" className="btn" onClick={() => hapusSoal(i)} disabled={soal.length === 1}>Hapus soal</button>
              </div>
              <textarea className="qtext" value={q.teks} onChange={(e) => { ubahSoal(i, { teks: e.target.value }); setError(""); }} placeholder="Tulis pertanyaan..." />
              {q.tipe === "pg" && (
                <>
                  {q.opsi.map((o, j) => (
                    <div className="qopt" key={j}>
                      <input type="radio" name={"kunci" + i} checked={q.kunci === j} onChange={() => ubahSoal(i, { kunci: j })} title="Tandai sebagai jawaban benar" />
                      <span className="mu">{"ABCDE"[j]}</span>
                      <input type="text" value={o} onChange={(e) => { ubahOpsi(i, j, e.target.value); setError(""); }} placeholder={"Pilihan " + "ABCDE"[j]} />
                    </div>
                  ))}
                  <p className="mu" style={{ margin: "6px 0 0" }}>Pilih bulatan di kiri untuk menandai jawaban yang benar.</p>
                </>
              )}
            </div>
          ))}
          <div className="acts" style={{ justifyContent: "flex-start" }}>
            <button type="button" className="btn" onClick={() => setSoal((l) => [...l, kosongAsesmen()])}>+ Soal Pilihan Ganda</button>
            <button type="button" className="btn" onClick={() => setSoal((l) => [...l, kosongEsaiAsesmen()])}>+ Soal Esai</button>
          </div>

          {error && <p className="qerr">{error}</p>}
          <div className="acts" style={{ marginTop: 14 }}>
            <button type="button" className="btn" onClick={onClose}>Batal</button>
            <button type="submit" className="btn p">Simpan Asesmen</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditButton({ onClick }) {
  return (
    <button className="btn btn-edit" onClick={onClick}>
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
      Edit
    </button>
  );
}

function DeleteButton({ onClick }) {
  return (
    <button className="btn btn-danger" onClick={onClick}>
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        <path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      </svg>
      Hapus
    </button>
  );
}

export default function DashboardGuru() {
  const [loggedIn, setLoggedIn] = useState(true);
  const router = useRouter();
  const [page, setPage] = useState("home");
  const { guru, ready, galat, materi, tugas, penilaian, siswa, pengumuman, asesmen, hasil, simpanItem, hapusItem, ubahNilai, simpanSemuaNilai, logout } = useGuruData();
  const [modal, setModal] = useState(null); // { type, mode: 'add' | 'edit', item }
  const [toastMsg, setToastMsg] = useState("");

  const openAdd = (type) => setModal({ type: type === "kuis" || type === "tugas" ? "tugas" : type, mode: "add", item: {}, jenis: type });
  const openEdit = (type, item) => setModal({ type, mode: "edit", item });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "light");
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2200);
  };

  const goto = (p) => {
    setPage(p);
    window.scrollTo(0, 0);
  };

  const handleModalSubmit = async (type, mode, obj) => {
    try {
      await simpanItem(type, mode, obj);
      const nama = type === "tugas" ? (obj.jenis === "kuis" ? "Kuis" : "Tugas") : type === "asesmen" ? "Asesmen" : FORMS[type].title.replace("Tambah ", "").replace("Buat ", "");
      showToast(mode === "edit" ? "Perubahan disimpan" : nama + " berhasil ditambahkan");
      setModal(null);
    } catch (e) {
      showToast(e.message);
    }
  };

  const hapus = async (type, id) => {
    try {
      await hapusItem(type, id);
      showToast("Data dihapus");
    } catch (e) {
      showToast(e.message);
    }
  };

  const simpanNilai = async () => {
    try {
      const n = await simpanSemuaNilai();
      showToast(n ? "Nilai berhasil disimpan" : "Tidak ada perubahan nilai");
    } catch (e) {
      showToast(e.message);
    }
  };

  const updateNilai = (id, val) => ubahNilai(id, val);

  if (!ready) return <div style={{ padding: 40, fontFamily: "system-ui, sans-serif" }}>{galat || "Memuat…"}</div>;

  if (!loggedIn) {
    return (
      <>
        <GlobalStyle />
        <div className="login">
          <div className="login-box">
            <div className="login-top">
              <img src={LOGO_URL} alt="Logo SMK Citra Negara" className="login-logo" />
              <TopIllustration />
            </div>
            <h1>Selamat Mengajar!</h1>
            <p className="login-sub">Login untuk melanjutkan ke sistem</p>

            <label className="login-label">Username</label>
            <div className="login-field">
              <span>👤</span>
              <input value="ahmad.fauzan" disabled readOnly placeholder="Masukkan username Anda" />
            </div>

            <label className="login-label">Password</label>
            <div className="login-field">
              <span>🔒</span>
              <input type="password" value="••••••••" disabled readOnly placeholder="Masukkan password Anda" />
            </div>

            <div className="login-actions">
              <button className="btn p" onClick={() => setLoggedIn(true)}>
                Login
              </button>
              <button className="btn login-forgot" onClick={() => showToast("Hubungi admin untuk reset password")}>
                Lupa Password
              </button>
            </div>

            <div className="login-footer">
              <b>LMS SMK Citra Negara</b>
              <p>Platform Pembelajaran Digital</p>
            </div>

            <BottomIllustration />
          </div>
        </div>
        {toastMsg && <div id="toast">{toastMsg}</div>}
      </>
    );
  }

  return (
    <>
      <GlobalStyle />
      <div id="app">
        <aside>
          <div className="brand">
            <div className="logo">
              <img src={LOGO_URL} alt="Logo SMK Citra Negara" />
            </div>
            <div>
              <b>LMS</b>
              <small>SMK CITRA NEGARA</small>
            </div>
          </div>
          <nav>
            {PAGES.map(([k, l, ic]) => (
              <button key={k} className={"nav-item" + (page === k ? " on" : "")} onClick={() => goto(k)}>
                <NavIcon name={ic} />
                {l}
              </button>
            ))}
          </nav>
          <div className="bot">
            <button
              onClick={async () => {
                await logout();
                setLoggedIn(false);
                router.push("/");
              }}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Logout
            </button>
          </div>
        </aside>

        <main>
          <div className="top">
            <span>LMS SMK CITRA NEGARA</span>
            <div className="me">
              <div>
                <b>{guru.name}</b>
                <div className="mu">{guru.mapel ? "Guru " + guru.mapel : "Guru"}</div>
              </div>
              <div className="av">{guru.inisial}</div>
            </div>
          </div>

          <div id="view">
            {page === "home" && (
              <>
                <h2>Selamat datang, {guru.name}!</h2>
                <div className="quick">
                  {[
                    ["materi", "Materi"],
                    ["tugas", "Tugas"],
                    ["kuis", "Kuis"],
                    ["penilaian", "Penilaian"],
                    ["asesmen", "Asesmen"],
                    ["nilai", "Nilai"],
                  ].map(([k, l]) => (
                    <button key={k} onClick={() => goto(k)}>
                      {l}
                    </button>
                  ))}
                </div>
                <section className="card">
                  <h3>Tugas berjalan</h3>
                  {tugas.length ? (
                    tugas.map((t) => (
                      <Row
                        key={t.id}
                        left={
                          <>
                            <b>{t.judul}</b>{t.jenis === "kuis" && <span className="badge kuis">Kuis</span>}
                            <div className="mu">{ringkasTugas(t)}</div>
                          </>
                        }
                        right={
                          <>
                            <span className={"badge" + (t.terkumpul === t.total ? " ok" : "")}>
                              {t.terkumpul}/{t.total} terkumpul
                            </span>
                            <button className="btn" onClick={() => hapus("tugas", t.id)}>
                              Hapus
                            </button>
                          </>
                        }
                      />
                    ))
                  ) : (
                    <div className="row mu">Belum ada tugas.</div>
                  )}
                </section>
                <section className="card">
                  <h3>Pengumuman terbaru</h3>
                  {pengumuman.slice(0, 2).length ? (
                    pengumuman.slice(0, 2).map((i) => (
                      <Row
                        key={i.id}
                        left={
                          <>
                            <b>{i.judul}</b>
                            <div className="mu">{i.content}</div>
                          </>
                        }
                        right={
                          <>
                            <span className="badge ok">{i.target}</span>
                            <span className="mu">{i.date}</span>
                          </>
                        }
                      />
                    ))
                  ) : (
                    <div className="row mu">Belum ada pengumuman.</div>
                  )}
                </section>
              </>
            )}

            {page === "materi" && (
              <>
                <div className="toolbar">
                  <h2 style={{ margin: 0 }}>Materi</h2>
                  <button className="btn p" onClick={() => openAdd("materi")}>
                    + Tambah Materi
                  </button>
                </div>
                <section className="card">
                  {materi.length ? (
                    materi.map((m) => (
                      <Row
                        key={m.id}
                        left={
                          <>
                            <b>{m.judul}</b>
                            <div className="mu">{m.mapel}</div>
                            <p className="mu" style={{ margin: "4px 0 0" }}>
                              {m.isi}
                            </p>
                          </>
                        }
                        right={
                          <>
                            <EditButton onClick={() => openEdit("materi", m)} />
                            <DeleteButton onClick={() => hapus("materi", m.id)} />
                          </>
                        }
                      />
                    ))
                  ) : (
                    <div className="row mu">Belum ada materi.</div>
                  )}
                </section>
              </>
            )}

            {page === "tugas" && (
              <>
                <div className="toolbar" style={{ gap: 8 }}>
                  <h2 style={{ margin: 0 }}>Tugas</h2>
                  <button className="btn p" onClick={() => openAdd("tugas")}>
                    + Tambah Tugas
                  </button>
                </div>
                <section className="card">
                  {tugas.filter((t) => t.jenis !== "kuis").length ? (
                    tugas.filter((t) => t.jenis !== "kuis").map((t) => (
                      <Row
                        key={t.id}
                        left={
                          <>
                            <b>{t.judul}</b>
                            <div className="mu">{ringkasTugas(t)}</div>
                          </>
                        }
                        right={
                          <>
                            <span className={"badge" + (t.terkumpul === t.total ? " ok" : "")}>
                              {t.terkumpul}/{t.total} terkumpul
                            </span>
                            <EditButton onClick={() => openEdit("tugas", t)} />
                            <DeleteButton onClick={() => hapus("tugas", t.id)} />
                          </>
                        }
                      />
                    ))
                  ) : (
                    <div className="row mu">Belum ada tugas.</div>
                  )}
                </section>
              </>
            )}

            {page === "kuis" && (
              <>
                <div className="toolbar" style={{ gap: 8 }}>
                  <h2 style={{ margin: 0 }}>Kuis</h2>
                  <button className="btn p" onClick={() => openAdd("kuis")}>
                    + Tambah Kuis
                  </button>
                </div>
                <section className="card">
                  {tugas.filter((t) => t.jenis === "kuis").length ? (
                    tugas.filter((t) => t.jenis === "kuis").map((t) => (
                      <Row
                        key={t.id}
                        left={
                          <>
                            <b>{t.judul}</b>
                            <div className="mu">{ringkasTugas(t)}</div>
                          </>
                        }
                        right={
                          <>
                            <span className={"badge" + (t.terkumpul === t.total ? " ok" : "")}>
                              {t.terkumpul}/{t.total} terkumpul
                            </span>
                            <EditButton onClick={() => openEdit("tugas", t)} />
                            <DeleteButton onClick={() => hapus("tugas", t.id)} />
                          </>
                        }
                      />
                    ))
                  ) : (
                    <div className="row mu">Belum ada kuis.</div>
                  )}
                </section>
              </>
            )}

            {page === "penilaian" && (
              <>
                <div className="toolbar">
                  <h2 style={{ margin: 0 }}>Penilaian</h2>
                  <button className="btn p" onClick={() => openAdd("penilaian")}>
                    + Tambah Penilaian
                  </button>
                </div>
                <section className="card">
                  {penilaian.length ? (
                    penilaian.map((p) => (
                      <Row
                        key={p.id}
                        left={
                          <>
                            <b>{p.judul}</b>
                            <div className="mu">
                              {p.mapel} &middot; {p.jumlahSoal} soal
                            </div>
                          </>
                        }
                        right={
                          <>
                            <span className={"badge" + (p.status === "Aktif" ? " ok" : "")}>{p.status}</span>
                            <EditButton onClick={() => openEdit("penilaian", p)} />
                            <DeleteButton onClick={() => hapus("penilaian", p.id)} />
                          </>
                        }
                      />
                    ))
                  ) : (
                    <div className="row mu">Belum ada penilaian.</div>
                  )}
                </section>
              </>
            )}

            {page === "asesmen" && (
              <>
                <div className="toolbar">
                  <h2 style={{ margin: 0 }}>Asesmen</h2>
                  <button className="btn p" onClick={() => openAdd("asesmen")}>
                    + Buat Asesmen
                  </button>
                </div>
                <section className="card">
                  {asesmen.length ? (
                    asesmen.map((a) => {
                      const hs = hasil.filter((h) => h.asesmenId === a.id);
                      const skorList = hs.map((h) => h.skor).filter((s) => s !== null && s !== undefined);
                      const rata = skorList.length ? Math.round(skorList.reduce((n, s) => n + s, 0) / skorList.length) : null;
                      return (
                        <div key={a.id}>
                          <Row
                            left={
                              <>
                                <b>{a.judul}</b>
                                <div className="mu">{ringkasAsesmen(a)}</div>
                                <span className="badge" style={{ marginTop: 6 }}>
                                  {hs.length} dikerjakan{rata !== null ? ` · rata-rata skor PG ${rata}` : a.soal?.some((q) => q.tipe === "esai") ? " · esai dinilai manual" : ""}
                                </span>
                              </>
                            }
                            right={
                              <>
                                <EditButton onClick={() => openEdit("asesmen", a)} />
                                <DeleteButton onClick={() => hapus("asesmen", a.id)} />
                              </>
                            }
                          />
                          {hs.length > 0 && (
                            <div style={{ borderBottom: "1px solid var(--ln)", padding: "8px 18px 12px" }}>
                              {hs.map((h) => (
                                <div key={h.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "4px 0" }}>
                                  <span className="mu">{h.siswaNama}{h.esai > 0 && " · esai menunggu penilaian guru"}</span>
                                  <b style={{ color: (h.skor ?? 0) >= 70 ? "var(--okt)" : "var(--badt)" }}>
                                    {h.skor !== null ? `Skor PG ${h.skor} (${h.benar}/${h.total})` : `Jawaban ${h.total} soal`}
                                  </b>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="row mu">Belum ada asesmen.</div>
                  )}
                </section>
              </>
            )}

            {page === "nilai" && (
              <>
                <h2>Nilai &middot; {guru.mapel || "Semua mapel"} &middot; {guru.kelasDiampu || "Semua kelas"}</h2>
                <section className="card">
                  <table>
                    <tbody>
                      <tr>
                        <th>Nama Siswa</th>
                        <th>Kelas</th>
                        <th>Nilai</th>
                      </tr>
                      {siswa.map((s) => (
                        <tr key={s.id}>
                          <td>{s.nama}</td>
                          <td>{s.kelas}</td>
                          <td>
                            <input
                              className="nilai-input"
                              type="number"
                              min="0"
                              max="100"
                              defaultValue={s.nilai ?? ""}
                              onChange={(e) => updateNilai(s.id, e.target.value)}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
                <button className="btn p" onClick={simpanNilai}>
                  Simpan Nilai
                </button>
              </>
            )}

            {page === "pengumuman" && (
              <>
                <div className="toolbar">
                  <h2 style={{ margin: 0 }}>Pengumuman</h2>
                  <button className="btn p" onClick={() => openAdd("pengumuman")}>
                    + Buat Pengumuman
                  </button>
                </div>
                <section className="card">
                  {pengumuman.length ? (
                    pengumuman.map((i) => (
                      <Row
                        key={i.id}
                        left={
                          <>
                            <b>{i.judul}</b>
                            <div className="mu">{i.content}</div>
                          </>
                        }
                        right={
                          <>
                            <span className="badge ok">{i.target}</span>
                            <span className="mu">{i.date}</span>
                            <EditButton onClick={() => openEdit("pengumuman", i)} />
                            <DeleteButton onClick={() => hapus("pengumuman", i.id)} />
                          </>
                        }
                      />
                    ))
                  ) : (
                    <div className="row mu">Belum ada pengumuman.</div>
                  )}
                </section>
              </>
            )}

            {page === "profil" && (
              <>
                <h2>Profil</h2>
                <section className="card">
                  <div className="row">
                    <div className="av" style={{ width: 56, height: 56, fontSize: 18 }}>
                      {guru.inisial}
                    </div>
                    <div style={{ flex: 1 }}>
                      <b style={{ fontSize: 16 }}>{guru.name}</b>
                      <div className="mu">Guru &middot; {guru.mapel || "-"}</div>
                    </div>
                  </div>
                  {[
                    ["NIP", guru.nip || "-"],
                    ["Mata Pelajaran", guru.mapel || "-"],
                    ["Kelas Diampu", guru.kelasDiampu || "-"],
                    ["Email", guru.email],
                  ].map((r, i) => (
                    <div className="row" key={i}>
                      <span className="mu">{r[0]}</span>
                      <span>{r[1]}</span>
                    </div>
                  ))}
                </section>
              </>
            )}
          </div>
        </main>
      </div>

      {modal && modal.type === "tugas" && (
        <TugasBuilderModal mode={modal.mode} item={modal.item} jenisAwal={modal.jenis} onClose={() => setModal(null)} onSubmit={handleModalSubmit} />
      )}
      {modal && modal.type === "asesmen" && (
        <AsesmenBuilderModal mode={modal.mode} item={modal.item} onClose={() => setModal(null)} onSubmit={handleModalSubmit} />
      )}
      {modal && modal.type !== "tugas" && modal.type !== "asesmen" && (
        <AddFormModal type={modal.type} mode={modal.mode} item={modal.item} onClose={() => setModal(null)} onSubmit={handleModalSubmit} />
      )}

      {toastMsg && <div id="toast">{toastMsg}</div>}
    </>
  );
}

function TopIllustration() {
  return (
    <svg viewBox="0 0 90 74" width="86" height="70" className="login-top-illus">
      <rect x="30" y="8" width="52" height="38" rx="4" fill="#eaf0f5" stroke="#3B5B7A" strokeWidth="2" />
      <rect x="35" y="13" width="42" height="24" rx="2" fill="#fff" />
      <path d="M40 18h20M40 23h32M40 28h26" stroke="#c9a227" strokeWidth="2" strokeLinecap="round" />
      <rect x="50" y="46" width="12" height="5" fill="#3B5B7A" />
      <rect x="42" y="51" width="28" height="4" rx="2" fill="#3B5B7A" />
      <circle cx="18" cy="24" r="15" fill="#fff" stroke="#c9a227" strokeWidth="2" />
      <path d="M9 20h18M9 24h18M9 28h12" stroke="#3B5B7A" strokeWidth="2" strokeLinecap="round" />
      <circle cx="20" cy="56" r="9" fill="none" stroke="#3B5B7A" strokeWidth="2.5" />
      <line x1="27" y1="63" x2="34" y2="70" stroke="#3B5B7A" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function BottomIllustration() {
  return (
    <svg viewBox="0 0 220 110" width="100%" height="100" className="login-bottom-illus">
      <ellipse cx="110" cy="100" rx="90" ry="8" fill="#eef1f5" />
      <rect x="70" y="55" width="46" height="30" rx="4" fill="#3B5B7A" />
      <rect x="76" y="60" width="34" height="18" rx="2" fill="#eaf0f5" />
      <rect x="60" y="85" width="66" height="6" rx="3" fill="#c9a227" />
      <circle cx="45" cy="48" r="13" fill="#f4c89a" />
      <rect x="33" y="60" width="24" height="32" rx="8" fill="#3B5B7A" />
      <rect x="36" y="66" width="18" height="10" rx="2" fill="#c9a227" />
      <circle cx="172" cy="46" r="13" fill="#f4c89a" />
      <rect x="160" y="59" width="24" height="33" rx="8" fill="#c9a227" />
      <rect x="163" y="66" width="18" height="10" rx="2" fill="#3B5B7A" />
      <rect x="150" y="30" width="16" height="20" rx="2" fill="#fff" stroke="#3B5B7A" strokeWidth="2" />
      <path d="M153 35h10M153 39h10M153 43h6" stroke="#3B5B7A" strokeWidth="1.5" />
    </svg>
  );
}

function GlobalStyle() {
  return (
    <style>{`
:root{--brand:#3B5B7A;--dark:#2C4661;--gold:#c9a227;--bg:#f1f4f7;--card:#fff;--tx:#1f2933;--mu:#64748b;--ln:#e2e8f0;--lk:#3B5B7A;--bad:#fdecea;--badt:#b42318;--ok:#e7f6ec;--okt:#1a7f37;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
html{scroll-padding-top:env(safe-area-inset-top,0px)}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;background:var(--bg);color:var(--tx);font:14px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#app{display:flex;min-height:100vh}
aside{width:232px;background:var(--brand);color:#fff;display:flex;flex-direction:column;position:sticky;top:0;height:100vh;flex-shrink:0}
.brand{display:flex;gap:10px;align-items:center;padding:18px;border-bottom:1px solid #ffffff22}
.logo{width:40px;height:40px;border-radius:50%;background:#fff;display:grid;place-items:center;flex-shrink:0;padding:4px}
.logo img{width:100%;height:100%;object-fit:contain}
.brand b{font-size:13px;line-height:1.2;display:block}.brand small{font-size:11px;opacity:.7}
nav{flex:1;padding:14px;display:flex;flex-direction:column;gap:8px;overflow-y:auto}
.nav-item{background:none;color:#ffffffe6;text-align:left;padding:10px 16px;border-radius:999px;cursor:pointer;font:inherit;border:0;display:flex;align-items:center;gap:10px;font-weight:500}
.nav-item:hover{background:#ffffff1a}
.nav-item.on{background:#fff;color:var(--brand);font-weight:600}
.bot{padding:14px;border-top:1px solid #ffffff22}
.bot button{color:#fca5a5;width:100%;background:none;border:0;cursor:pointer;font:inherit;display:flex;align-items:center;gap:8px;padding:9px 14px}
main{flex:1;min-width:0}
.top{display:flex;justify-content:space-between;align-items:center;padding:12px 24px;background:var(--card);border-bottom:1px solid var(--ln)}
.top span{color:var(--lk);font-weight:600;font-size:12px;letter-spacing:.03em}
.me{display:flex;gap:10px;align-items:center;text-align:right;line-height:1.2}
.av{width:34px;height:34px;border-radius:50%;background:var(--gold);color:#fff;display:grid;place-items:center;font-weight:700;font-size:12px}
#view{padding:24px;width:100%}
h2{margin:0 0 14px;font-size:18px}
.quick{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:14px 0 18px}
.quick button{background:var(--brand);color:#fff;border:0;border-radius:12px;padding:16px;cursor:pointer;font:inherit;font-weight:600}
.quick button:hover{background:var(--dark)}
.card{background:var(--card);border:1px solid var(--ln);border-radius:14px;margin-bottom:16px;overflow:hidden}
.card>h3{margin:0;padding:14px 18px;font-size:15px;border-bottom:1px solid var(--ln);display:flex;justify-content:space-between;align-items:center}
.row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 18px;border-bottom:1px solid var(--ln)}
.row:last-child{border:0}
.mu{color:var(--mu);font-size:12px}
.badge{font-size:11px;padding:3px 10px;border-radius:99px;background:var(--bad);color:var(--badt);white-space:nowrap}
.badge.ok{background:var(--ok);color:var(--okt)}
.btn{border:1px solid var(--ln);background:var(--card);color:var(--tx);border-radius:8px;padding:7px 14px;cursor:pointer;font:inherit;font-size:13px}
.btn:hover{border-color:var(--brand)}
.btn.p{background:var(--brand);border-color:var(--brand);color:#fff}
.btn{display:inline-flex;align-items:center;gap:6px}
.btn:disabled{opacity:.45;cursor:not-allowed}
.btn-edit{color:var(--brand);border-color:var(--brand)}
.btn-edit:hover{background:var(--brand);color:#fff}
.btn-danger{color:var(--badt);border-color:#f2b8b0}
.btn-danger:hover{background:var(--badt);color:#fff;border-color:var(--badt)}
.acts{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:flex-end}
table{width:100%;border-collapse:collapse}
th,td{padding:10px 18px;text-align:left;border-bottom:1px solid var(--ln)}
th{color:var(--mu);font-weight:500;font-size:12px}
.nilai-input{width:70px;padding:6px 8px;border:1px solid var(--ln);border-radius:8px;font:inherit;text-align:center}
.toolbar{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:10px;flex-wrap:wrap}
.modal{position:fixed;inset:0;background:#0009;display:grid;place-items:center;padding:16px;z-index:9}
.box{background:var(--card);border-radius:14px;padding:20px;width:100%;max-width:440px;max-height:85vh;overflow:auto}
.box h3{margin:0 0 14px}
.field{display:block;margin-bottom:12px;text-align:left}
.field span{display:block;font-size:12px;color:var(--mu);margin-bottom:4px;font-weight:500}
.field input,.field select,.field textarea{width:100%;padding:9px 12px;border:1px solid var(--ln);border-radius:8px;font:inherit;background:var(--bg);color:var(--tx)}
.field textarea{min-height:80px;resize:vertical}
.box.qb{max-width:660px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.qcard{border:1px solid var(--ln);border-radius:12px;padding:12px;margin:10px 0;background:var(--bg)}
.qhead{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-weight:600;font-size:13px}
.qtext{width:100%;min-height:64px;padding:8px 10px;border:1px solid var(--ln);border-radius:8px;font:inherit;background:#fff;color:var(--tx);resize:vertical}
.qopt{display:flex;gap:8px;align-items:center;margin:6px 0}
.qopt input[type=text]{flex:1;padding:8px 10px;border:1px solid var(--ln);border-radius:8px;font:inherit;background:#fff;color:var(--tx)}
.qerr{color:var(--badt);font-size:12px;margin:10px 0 0}
.badge.kuis{background:#c9a22720;color:#8a6d00;margin-left:8px}
.login{position:fixed;inset:0;background:linear-gradient(180deg,#243b52,#3B5B7A);display:grid;place-items:center;z-index:20;padding:16px}
.login-box{background:var(--card);border-radius:22px;padding:32px 28px;width:100%;max-width:360px;text-align:center;box-shadow:0 20px 50px rgba(15,23,42,.35)}
.login-top{display:flex;align-items:center;justify-content:center;gap:14px;margin-bottom:6px}
.login-logo{width:70px;height:70px;object-fit:contain;flex-shrink:0}
.login-top-illus{flex-shrink:0}
.login-box h1{font-size:19px;margin:6px 0 2px}
.login-sub{color:var(--mu);font-size:12.5px;margin:0 0 20px}
.login-label{display:block;text-align:left;font-size:11px;font-weight:600;letter-spacing:.04em;color:var(--mu);text-transform:uppercase;margin:14px 0 6px}
.login-field{display:flex;align-items:center;gap:8px;background:var(--bg);border:1px solid var(--ln);border-radius:10px;padding:10px 12px}
.login-field input{flex:1;border:0;background:transparent;font:inherit;color:var(--tx);outline:none;padding:0}
.login-actions{display:flex;gap:10px;margin-top:20px}
.login-actions .btn{flex:1;padding:10px 0;justify-content:center}
.login-forgot{background:var(--brand);color:#fff;border-color:var(--brand);opacity:.85}
.login-footer{margin-top:26px;padding-top:18px;border-top:1px solid var(--ln)}
.login-footer b{display:block;font-size:14px;color:var(--brand)}
.login-footer p{margin:2px 0 0;font-size:12px;color:var(--mu)}
.login-bottom-illus{display:block;margin-top:16px}
#toast{position:fixed;bottom:calc(20px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);background:var(--dark);color:#fff;padding:9px 16px;border-radius:99px;font-size:13px;z-index:30}
@media (max-width:760px){#app{flex-direction:column}aside{width:100%;height:auto;position:static}nav{flex-direction:row;overflow-x:auto}.nav-item{white-space:nowrap}.quick{grid-template-columns:1fr 1fr}#view{padding:16px}.top{padding:10px 16px}.row{flex-direction:column;align-items:flex-start}.acts{justify-content:flex-start}.grid2{grid-template-columns:1fr}}
`}</style>
  );
}