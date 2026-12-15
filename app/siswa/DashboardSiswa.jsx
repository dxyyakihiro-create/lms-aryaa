"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import LOGO_URL from "../../lib/logo";
import { useLms, SISWA_ID, kumpulFile, kumpulJawaban } from "../../lib/lmsStore";

const NAV_ICONS = {
  home: (<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>),
  materi: (<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></svg>),
  ujian: (<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M9 15l2 2 4-4" /></svg>),
  tugas: (<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M9 12h6M9 16h6" /></svg>),
  kuis: (<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>),
  nilai: (<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>),
  info: (<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>),
  profil: (<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>),
};

const PAGES = [
  ["home", "Beranda"],
  ["materi", "Materi"],
  ["ujian", "Assessment"],
  ["tugas", "Tugas"],
  ["kuis", "Kuis"],
  ["nilai", "Nilai"],
  ["info", "Pengumuman"],
  ["profil", "Profil"],
];

const EMPTY = { siswa: [], materi: [], tugas: [], asesmen: [], pengumuman: [], submissions: [] };

const fmtTgl = (d) => {
  const x = new Date(d);
  return isNaN(x) ? d : x.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
};

// format soal asesmen guru (teks/opsi/kunci) -> format pengerjaan siswa (t/o/a)
const normSoal = (q) => (q.tipe === "esai" ? { tipe: "esai", t: q.teks } : { tipe: "pg", t: q.teks, o: q.opsi, a: q.kunci });

const statusKerja = (sb) => {
  if (!sb) return "Belum dikerjakan";
  if (sb.hasil) {
    const h = sb.hasil;
    return h.skorPg !== null ? "Selesai · skor PG " + h.skorPg + (h.esai ? " · esai menunggu" : "") : "Selesai";
  }
  return "Dikumpulkan";
};

// ---------- sub komponen baris ----------
function TugasRow({ t, onUpload }) {
  return (
    <div className="row">
      <div>
        <b>{t.judul}</b>
        <div className="mu">
          {t.mapel} · tenggat {t.due}
          {t.file ? " · " + t.file : ""}
        </div>
      </div>
      <div className="acts">
        <span className={"badge" + (t.done ? " ok" : "")}>{t.done ? "Sudah Dikumpulkan" : "Belum Dikumpulkan"}</span>
        <button className={"btn" + (t.done ? "" : " p")} onClick={() => onUpload("t" + t.id)}>
          {t.done ? "Ganti file" : "Upload"}
        </button>
      </div>
    </div>
  );
}

function MateriRow({ m, onView, onDownload }) {
  return (
    <div className="row">
      <div>
        <b>{m.judul}</b>
        <div className="mu">
          {m.mapel} · {m.guru || "Guru"}
        </div>
      </div>
      <div className="acts">
        <button className="btn" onClick={() => onView(m.id)}>Lihat</button>
        <button className="btn p" onClick={() => onDownload(m.id)}>Unduh</button>
      </div>
    </div>
  );
}

function UjianRow({ u, onQuiz, onUpload }) {
  const sudah = !!u.hasil;
  const ok = u.st !== "Belum dikerjakan";
  const pg = u.soal.filter((q) => q.tipe === "pg").length;
  const esai = u.soal.length - pg;
  return (
    <div className="row">
      <div>
        <b>{u.judul}</b>
        <div className="mu">
          {u.mapel} · {u.durasi > 0 ? u.durasi + " menit" : "tanpa batas waktu"} · {pg} PG{esai ? " + " + esai + " esai" : ""}
          {u.file ? " · " + u.file : ""}
        </div>
      </div>
      <div className="acts">
        <span className={"badge" + (ok ? " ok" : "")}>{u.st}</span>
        <button className="btn p" onClick={() => onQuiz(u.id)}>{sudah ? "Lihat Hasil" : "Kerjakan"}</button>
        {!sudah && (
          <button className="btn" onClick={() => onUpload("u" + u.id)}>Upload jawaban</button>
        )}
      </div>
    </div>
  );
}

function KuisRow({ k, onStart }) {
  const sudah = !!k.hasil;
  const pg = k.soal.filter((q) => q.tipe === "pg").length;
  const esai = k.soal.length - pg;
  return (
    <div className="row">
      <div>
        <b>{k.judul}</b>
        <div className="mu">
          {k.mapel} · tanggal {k.tanggal} · {k.durasi} menit · {pg} PG{esai ? " + " + esai + " esai" : ""}
        </div>
      </div>
      <div className="acts">
        <span className={"badge" + (sudah ? " ok" : "")}>{k.st}</span>
        <button className="btn p" onClick={() => onStart(k.id)}>{sudah ? "Lihat Hasil" : "Kerjakan"}</button>
      </div>
    </div>
  );
}

export default function DashboardSiswa() {
  const s = useLms();
  const data = s || EMPTY;

  const [loggedIn, setLoggedIn] = useState(true);
  const router = useRouter();
  const [page, setPage] = useState("home");
  const [modal, setModal] = useState(null); // { type: 'view'|'quiz'|'kuis', id }
  const [query, setQuery] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loginError, setLoginError] = useState("");
  const fileInputRef = useRef(null);
  const pendingUpload = useRef(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "light");
  }, []);

  // ---------- data turunan dari store (apa yang dibuat guru) ----------
  const me = data.siswa.find((x) => x.id === SISWA_ID) || { nama: "Siswa", kelas: "-", nilai: null };
  const inisial = me.nama.slice(0, 2).toUpperCase();
  const subs = data.submissions.filter((x) => x.siswaId === SISWA_ID);
  const sub = (type, id) => subs.find((x) => x.type === type && x.refId === id);

  const materi = data.materi;
  const tugas = data.tugas
    .filter((t) => t.jenis !== "kuis")
    .map((t) => {
      const sb = sub("tugas", t.id);
      return { id: t.id, judul: t.judul, mapel: t.mapel, due: fmtTgl(t.due), done: !!sb, file: sb ? sb.file : null };
    });
  const kuis = data.tugas
    .filter((t) => t.jenis === "kuis")
    .map((k) => {
      const sb = sub("kuis", k.id);
      return { id: k.id, judul: k.judul, mapel: k.mapel, tanggal: fmtTgl(k.due), durasi: k.durasi, soal: k.soal || [], hasil: sb ? sb.hasil || null : null, st: statusKerja(sb) };
    });
  const ujian = data.asesmen.map((a) => {
    const sb = sub("asesmen", a.id);
    return { id: a.id, judul: a.judul, mapel: a.mapel, durasi: a.durasi || 0, soal: (a.soal || []).map(normSoal), hasil: sb ? sb.hasil || null : null, file: sb ? sb.file || null : null, st: statusKerja(sb) };
  });
  const pengumuman = data.pengumuman.filter((p) => /semua|siswa/i.test(p.target));

  // nilai: nilai akhir dari guru + skor PG kuis/asesmen yang sudah dikerjakan
  const nilai = [];
  if (me.nilai !== null && me.nilai !== undefined) nilai.push(["Basis Data", "Nilai Akhir (guru)", me.nilai]);
  kuis.forEach((k) => k.hasil && k.hasil.skorPg !== null && nilai.push([k.mapel, k.judul, k.hasil.skorPg]));
  ujian.forEach((u) => u.hasil && u.hasil.skorPg !== null && nilai.push([u.mapel, u.judul, u.hasil.skorPg]));
  const rata = nilai.length ? Math.round((nilai.reduce((a, n) => a + n[2], 0) / nilai.length) * 10) / 10 : "-";

  // ---------- aksi ----------
  const showToast = (msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 2200);
  };

  const goto = (p) => {
    setPage(p);
    setQuery("");
    window.scrollTo(0, 0);
  };

  const startUpload = (key) => {
    pendingUpload.current = key;
    fileInputRef.current?.click();
  };

  const handleFileChosen = (e) => {
    const f = e.target.files?.[0];
    const key = pendingUpload.current;
    if (!f || !key) return;
    const id = Number(key.slice(1));
    kumpulFile(key[0] === "t" ? "tugas" : "asesmen", id, f.name);
    showToast("File " + f.name + " berhasil diupload");
    e.target.value = "";
  };

  const downloadMateri = (id) => {
    const m = materi.find((x) => x.id === id);
    if (!m) return;
    const blob = new Blob([m.judul + "\n" + m.mapel + " - " + (m.guru || "Guru") + "\n\n" + m.isi], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = m.judul + ".txt";
    a.click();
    showToast("Mengunduh " + m.judul);
  };

  const finishKuis = (id, h) => {
    kumpulJawaban("kuis", id, h);
    showToast(h.otomatis ? "Waktu habis, jawaban dikumpulkan" : "Jawaban terkirim");
  };

  const finishExam = (id, h) => {
    kumpulJawaban("asesmen", id, h);
    showToast(h.otomatis ? "Waktu habis, jawaban dikumpulkan" : "Jawaban terkirim");
  };

  const masuk = (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setLoginError("Isi username dan password dulu.");
      return;
    }
    setPassword("");
    setShowPw(false);
    setLoginError("");
    setLoggedIn(true);
  };

  if (!s) return <div style={{ padding: 40, fontFamily: "system-ui, sans-serif" }}>Memuat…</div>;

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
            <h1>Selamat Mengerjakan!</h1>
            <p className="login-sub">Login untuk melanjutkan ke sistem</p>

            <form onSubmit={masuk}>
              <label className="login-label">Username</label>
              <div className="login-field">
                <span>👤</span>
                <input type="text" value={username} onChange={(e) => { setUsername(e.target.value); setLoginError(""); }} placeholder="Masukkan username Anda" autoComplete="username" />
              </div>

              <label className="login-label">Password</label>
              <div className="login-field">
                <span>🔒</span>
                <input type={showPw ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); setLoginError(""); }} placeholder="Masukkan password Anda" autoComplete="current-password" />
                <button type="button" className="eye" onClick={() => setShowPw((v) => !v)} title={showPw ? "Sembunyikan password" : "Lihat password"}>
                  {showPw ? "🙈" : "👁️"}
                </button>
              </div>

              {loginError && <p className="login-error">{loginError}</p>}

              <div className="login-actions">
                <button type="submit" className="btn p">Login</button>
                <button type="button" className="btn login-forgot" onClick={() => showToast("Hubungi admin untuk reset password")}>
                  Lupa Password
                </button>
              </div>
            </form>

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

  const q = query.trim().toLowerCase();

  return (
    <>
      <GlobalStyle />
      <div id="app">
        <aside>
          <div className="brand">
            <div className="logo">
              <img src={LOGO_URL} alt="Logo SMK Citra Negara" style={{ width: 28, height: 28, objectFit: "contain" }} />
            </div>
            <div>
              <b>LMS</b>
              <small>SMK CITRA NEGARA</small>
            </div>
          </div>
          <nav>
            {PAGES.map(([k, l]) => (
              <button key={k} className={page === k ? "on" : ""} onClick={() => goto(k)}>
                {NAV_ICONS[k]}
                {l}
              </button>
            ))}
          </nav>
          <div className="bot">
            <button
              onClick={() => {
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
                <b>{me.nama}</b>
                <div className="mu">{me.kelas}</div>
              </div>
              <div className="av">{inisial}</div>
            </div>
          </div>

          <div id="view">
            {page === "home" && (
              <>
                <h2>Selamat datang, {me.nama}!</h2>
                <div className="quick">
                  {[
                    ["materi", "Materi"],
                    ["tugas", "Tugas"],
                    ["ujian", "Assessment"],
                    ["nilai", "Nilai Rata-Rata"],
                  ].map(([k, l]) => (
                    <button key={k} onClick={() => goto(k)}>{l}</button>
                  ))}
                </div>
                <section className="card">
                  <h3>
                    Tugas mendatang <span className="lnk" onClick={() => goto("tugas")}>Lihat semua</span>
                  </h3>
                  {tugas.filter((t) => !t.done).slice(0, 2).length ? (
                    tugas.filter((t) => !t.done).slice(0, 2).map((t) => <TugasRow key={t.id} t={t} onUpload={startUpload} />)
                  ) : (
                    <div className="row mu">Semua tugas sudah dikumpulkan.</div>
                  )}
                </section>
                <section className="card">
                  <h3>
                    Kuis tersedia <span className="lnk" onClick={() => goto("kuis")}>Lihat semua</span>
                  </h3>
                  {kuis.filter((k) => !k.hasil).slice(0, 2).length ? (
                    kuis.filter((k) => !k.hasil).slice(0, 2).map((k) => <KuisRow key={k.id} k={k} onStart={(id) => setModal({ type: "kuis", id })} />)
                  ) : (
                    <div className="row mu">Semua kuis sudah dikerjakan.</div>
                  )}
                </section>
                <section className="card">
                  <h3>
                    Materi terbaru <span className="lnk" onClick={() => goto("materi")}>Lihat semua</span>
                  </h3>
                  {materi.length ? (
                    materi.slice(0, 2).map((m) => (
                      <MateriRow key={m.id} m={m} onView={(id) => setModal({ type: "view", id })} onDownload={downloadMateri} />
                    ))
                  ) : (
                    <div className="row mu">Belum ada materi.</div>
                  )}
                </section>
              </>
            )}

            {page === "materi" && (
              <>
                <h2>Materi</h2>
                <section className="card">
                  {materi.length ? (
                    materi.map((m) => (
                      <MateriRow key={m.id} m={m} onView={(id) => setModal({ type: "view", id })} onDownload={downloadMateri} />
                    ))
                  ) : (
                    <div className="row mu">Belum ada materi dari guru.</div>
                  )}
                </section>
              </>
            )}

            {page === "ujian" && (
              <>
                <h2>Assessment</h2>
                <section className="card">
                  {ujian.length ? (
                    ujian.map((u) => <UjianRow key={u.id} u={u} onQuiz={(id) => setModal({ type: "quiz", id })} onUpload={startUpload} />)
                  ) : (
                    <div className="row mu">Belum ada asesmen dari guru.</div>
                  )}
                </section>
                <p className="mu">Kerjakan langsung di sini, atau upload jawaban dalam bentuk file.</p>
              </>
            )}

            {page === "tugas" && (
              <>
                <h2>Tugas</h2>
                <div className="searchbar">
                  <span className="search-ic">🔍</span>
                  <input type="search" placeholder="Cari judul tugas atau mata pelajaran..." value={query} onChange={(e) => setQuery(e.target.value)} />
                  {query && (
                    <button type="button" className="search-clear" onClick={() => setQuery("")} title="Bersihkan pencarian">✕</button>
                  )}
                </div>
                <section className="card">
                  {(() => {
                    const hasil = tugas.filter((t) => t.judul.toLowerCase().includes(q) || t.mapel.toLowerCase().includes(q));
                    return hasil.length ? (
                      hasil.map((t) => <TugasRow key={t.id} t={t} onUpload={startUpload} />)
                    ) : (
                      <div className="row mu">{q ? 'Tidak ada tugas yang cocok dengan "' + query + '".' : "Belum ada tugas dari guru."}</div>
                    );
                  })()}
                </section>
              </>
            )}

            {page === "kuis" && (
              <>
                <h2>Kuis</h2>
                <div className="searchbar">
                  <span className="search-ic">🔍</span>
                  <input type="search" placeholder="Cari kuis atau mata pelajaran..." value={query} onChange={(e) => setQuery(e.target.value)} />
                  {query && (
                    <button type="button" className="search-clear" onClick={() => setQuery("")} title="Bersihkan pencarian">✕</button>
                  )}
                </div>
                <section className="card">
                  {(() => {
                    const hasil = kuis.filter((k) => k.judul.toLowerCase().includes(q) || k.mapel.toLowerCase().includes(q));
                    return hasil.length ? (
                      hasil.map((k) => <KuisRow key={k.id} k={k} onStart={(id) => setModal({ type: "kuis", id })} />)
                    ) : (
                      <div className="row mu">{q ? 'Tidak ada kuis yang cocok dengan "' + query + '".' : "Belum ada kuis dari guru."}</div>
                    );
                  })()}
                </section>
                <p className="mu">Kuis dikerjakan langsung di sini dengan batas waktu. Soal pilihan ganda dinilai otomatis, esai dinilai guru.</p>
              </>
            )}

            {page === "nilai" && (
              <>
                <h2>Nilai</h2>
                <section className="card">
                  <h3>Rata-rata</h3>
                  <div className="big">{rata}</div>
                </section>
                <section className="card">
                  <table>
                    <tbody>
                      <tr>
                        <th>Mata Pelajaran</th>
                        <th>Jenis</th>
                        <th>Nilai</th>
                      </tr>
                      {nilai.length ? (
                        nilai.map((n, i) => (
                          <tr key={i}>
                            <td>{n[0]}</td>
                            <td>{n[1]}</td>
                            <td><b>{n[2]}</b></td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={3} className="mu">Belum ada nilai.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </section>
              </>
            )}

            {page === "info" && (
              <>
                <h2>Pengumuman</h2>
                <section className="card">
                  {pengumuman.length ? (
                    pengumuman.map((i) => (
                      <div className="row" key={i.id}>
                        <div>
                          <b>{i.judul}</b>
                          <div className="mu">{i.content}</div>
                        </div>
                        <div className="acts">
                          <span className="badge ok">{i.target}</span>
                          <span className="mu">{fmtTgl(i.date)}</span>
                        </div>
                      </div>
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
                    <div className="av" style={{ width: 56, height: 56, fontSize: 18 }}>{inisial}</div>
                    <div style={{ flex: 1 }}>
                      <b style={{ fontSize: 16 }}>{me.nama}</b>
                      <div className="mu">Siswa · {me.kelas}</div>
                    </div>
                  </div>
                  {[
                    ["NIS", "2425107"],
                    ["Kelas", me.kelas],
                    ["Jurusan", "Pengembangan Perangkat Lunak dan Gim"],
                    ["Wali Kelas", "Sri Wahyuni, S.Kom"],
                    ["Email", "arya@smkcitranegara.sch.id"],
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

      <input type="file" ref={fileInputRef} style={{ display: "none" }} onChange={handleFileChosen} />

      {modal?.type === "view" && <ViewMateriModal id={modal.id} materi={materi} onClose={() => setModal(null)} onDownload={downloadMateri} />}
      {modal?.type === "quiz" && <ExamModal id={modal.id} ujian={ujian} onClose={() => setModal(null)} onFinish={finishExam} />}
      {modal?.type === "kuis" && <ExamModal id={modal.id} ujian={kuis} nama="kuis" onClose={() => setModal(null)} onFinish={finishKuis} />}

      {toastMsg && <div id="toast">{toastMsg}</div>}
    </>
  );
}

function ViewMateriModal({ id, materi, onClose, onDownload }) {
  const m = materi.find((x) => x.id === id);
  if (!m) return null;
  return (
    <div className="modal">
      <div className="box">
        <h3>{m.judul}</h3>
        <p className="mu">{m.mapel} · {m.guru || "Guru"}</p>
        <p>{m.isi}</p>
        <div className="acts">
          <button className="btn" onClick={onClose}>Tutup</button>
          <button className="btn p" onClick={() => onDownload(m.id)}>Unduh</button>
        </div>
      </div>
    </div>
  );
}

function ExamModal({ id, ujian, nama = "assessment", onClose, onFinish }) {
  const u = ujian.find((x) => x.id === id);
  const batas = !!u && u.durasi > 0; // durasi 0 = tanpa batas waktu
  const [phase, setPhase] = useState(u && u.hasil ? "result" : "intro"); // intro | exam | result
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [sisa, setSisa] = useState(u ? u.durasi * 60 : 0);
  const [hasil, setHasil] = useState(u ? u.hasil : null);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const answersRef = useRef({});
  const doneRef = useRef(false);
  answersRef.current = answers;

  const selesai = (otomatis) => {
    if (doneRef.current) return;
    doneRef.current = true;
    const a = answersRef.current;
    const pgList = u.soal.map((q, n) => ({ q, n })).filter((x) => x.q.tipe === "pg");
    const benar = pgList.filter((x) => a[x.n] === x.q.a).length;
    const h = {
      benar,
      totalPg: pgList.length,
      skorPg: pgList.length ? Math.round((benar / pgList.length) * 100) : null,
      esai: u.soal.filter((q) => q.tipe === "esai").length,
      otomatis,
    };
    setHasil(h);
    setPhase("result");
    onFinish(id, h);
  };

  useEffect(() => {
    if (phase !== "exam" || !batas) return;
    const t = setInterval(() => setSisa((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [phase, batas]);

  useEffect(() => {
    if (phase === "exam" && batas && sisa <= 0) selesai(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sisa, phase]);

  if (!u) return null;

  const detik = Math.max(0, sisa);
  const waktu = String(Math.floor(detik / 60)).padStart(2, "0") + ":" + String(detik % 60).padStart(2, "0");
  const terjawab = (n) => (u.soal[n].tipe === "pg" ? answers[n] !== undefined : !!(answers[n] || "").trim());
  const pgCount = u.soal.filter((q) => q.tipe === "pg").length;

  const kosong = u.soal.filter((q, n) => !terjawab(n)).length;
  const kirim = () => setKonfirmasi(true);

  if (phase === "intro") {
    return (
      <div className="modal">
        <div className="box exam">
          <h3>{u.judul}</h3>
          <p className="mu">{u.mapel}</p>
          <div className="row" style={{ padding: "8px 0" }}><span className="mu">Waktu</span><b>{batas ? u.durasi + " menit" : "Tanpa batas"}</b></div>
          <div className="row" style={{ padding: "8px 0" }}><span className="mu">Soal pilihan ganda</span><b>{pgCount}</b></div>
          <div className="row" style={{ padding: "8px 0" }}><span className="mu">Soal esai</span><b>{u.soal.length - pgCount}</b></div>
          <p className="mu" style={{ margin: "12px 0" }}>
            {batas ? "Waktu mulai berjalan setelah kamu klik Mulai. Jawaban dikumpulkan otomatis kalau waktu habis, dan " : "Kamu bisa mengerjakan tanpa batas waktu, dan "}
            {nama} hanya bisa dikerjakan satu kali.
          </p>
          <div className="acts">
            <button className="btn" onClick={onClose}>Batal</button>
            <button className="btn p" onClick={() => setPhase("exam")}>Mulai Mengerjakan</button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "result" && hasil) {
    return (
      <div className="modal">
        <div className="box exam">
          <h3>Jawaban terkirim</h3>
          <p className="mu">{u.judul}</p>
          {hasil.otomatis && <p className="mu" style={{ color: "var(--badt)" }}>Waktu habis, jawaban dikumpulkan otomatis.</p>}
          {hasil.skorPg !== null && (
            <div className="row" style={{ padding: "10px 0" }}>
              <span>Pilihan ganda: {hasil.benar} benar dari {hasil.totalPg} soal</span>
              <b style={{ fontSize: 22 }}>{hasil.skorPg}</b>
            </div>
          )}
          {hasil.esai > 0 && (
            <div className="row" style={{ padding: "10px 0" }}>
              <span>Esai: {hasil.esai} soal</span>
              <span className="badge">Menunggu penilaian guru</span>
            </div>
          )}
          <div className="acts" style={{ marginTop: 12 }}>
            <button className="btn p" onClick={onClose}>Tutup</button>
          </div>
        </div>
      </div>
    );
  }

  if (konfirmasi) {
    return (
      <div className="modal">
        <div className="box exam">
          <h3>Kumpulkan jawaban?</h3>
          <p className="mu">
            {kosong ? "Masih ada " + kosong + " soal belum dijawab. " : "Semua soal sudah dijawab. "}
            Setelah dikumpulkan, jawaban tidak bisa diubah.
          </p>
          <div className="acts">
            <button className="btn" onClick={() => setKonfirmasi(false)}>Kembali</button>
            <button className="btn p" onClick={() => selesai(false)}>Ya, Kumpulkan</button>
          </div>
        </div>
      </div>
    );
  }

  const soal = u.soal[idx];
  return (
    <div className="modal">
      <div className="box exam">
        <div className="exam-head">
          <h3>{u.judul}</h3>
          {batas ? <span className={"timer" + (detik <= 60 ? " warn" : "")}>⏱ {waktu}</span> : <span className="timer">Tanpa batas waktu</span>}
        </div>
        <div className="qnav">
          {u.soal.map((_, n) => (
            <button key={n} className={(terjawab(n) ? "done " : "") + (n === idx ? "cur" : "")} onClick={() => setIdx(n)}>
              {n + 1}
            </button>
          ))}
        </div>
        <p className="mu">Soal {idx + 1} dari {u.soal.length} · {soal.tipe === "pg" ? "Pilihan ganda" : "Esai"}</p>
        <p style={{ fontWeight: 600, margin: "6px 0 10px" }}>{soal.t}</p>
        {soal.tipe === "pg" ? (
          soal.o.map((o, j) => (
            <label key={j} className={"opt" + (answers[idx] === j ? " sel" : "")}>
              <input type="radio" name={"q" + idx} checked={answers[idx] === j} onChange={() => setAnswers((a) => ({ ...a, [idx]: j }))} />
              <span>{o}</span>
            </label>
          ))
        ) : (
          <textarea className="esai" placeholder="Tulis jawabanmu di sini..." value={answers[idx] || ""} onChange={(e) => setAnswers((a) => ({ ...a, [idx]: e.target.value }))} />
        )}
        <div className="acts" style={{ justifyContent: "space-between", marginTop: 14 }}>
          <button className="btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>Sebelumnya</button>
          {idx < u.soal.length - 1 ? (
            <button className="btn p" onClick={() => setIdx(idx + 1)}>Selanjutnya</button>
          ) : (
            <button className="btn p" onClick={kirim}>Kumpulkan</button>
          )}
        </div>
        {idx < u.soal.length - 1 && (
          <div className="acts" style={{ marginTop: 8 }}>
            <button className="btn" onClick={kirim}>Kumpulkan sekarang</button>
          </div>
        )}
      </div>
    </div>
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
.logo{width:40px;height:40px;border-radius:50%;background:#fff;display:grid;place-items:center;flex-shrink:0}
.brand b{font-size:13px;line-height:1.2;display:block}.brand small{font-size:11px;opacity:.7}
nav{flex:1;min-height:0;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:6px}
aside button{background:none;border:0;color:#ffffffe6;text-align:left;padding:9px 14px;border-radius:999px;cursor:pointer;font:inherit;display:flex;align-items:center;gap:9px}
aside button svg{flex-shrink:0}
aside button:hover{background:#ffffff1a}
aside button.on{background:#fff;color:var(--brand);font-weight:600}
.bot{padding:14px;border-top:1px solid #ffffff22}.bot button{color:#fca5a5;width:100%;display:flex;align-items:center;gap:8px}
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
.acts{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:flex-end}
.lnk{color:var(--lk);cursor:pointer;font-size:12px;font-weight:600}
table{width:100%;border-collapse:collapse}
th,td{padding:10px 18px;text-align:left;border-bottom:1px solid var(--ln)}
th{color:var(--mu);font-weight:500;font-size:12px}
.big{font-size:32px;font-weight:700;color:var(--lk);padding:16px 18px}
.modal{position:fixed;inset:0;background:#0009;display:grid;place-items:center;padding:16px;z-index:9}
.box{background:var(--card);border-radius:14px;padding:20px;width:100%;max-width:460px;max-height:85vh;overflow:auto}
.box h3{margin:0 0 10px}.q{margin:12px 0}.q label{display:block;padding:3px 0;cursor:pointer}
.exam{max-width:620px}
.exam-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}
.exam-head h3{margin:0;font-size:16px}
.timer{font-variant-numeric:tabular-nums;font-weight:700;background:var(--ok);color:var(--okt);padding:5px 12px;border-radius:99px;white-space:nowrap}
.timer.warn{background:var(--bad);color:var(--badt)}
.qnav{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 14px}
.qnav button{width:30px;height:30px;border-radius:8px;border:1px solid var(--ln);background:var(--card);color:var(--tx);cursor:pointer;font:inherit;font-size:12px}
.qnav button.done{background:var(--ok);border-color:#b7e3c4}
.qnav button.cur{background:var(--brand);border-color:var(--brand);color:#fff}
.opt{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border:1px solid var(--ln);border-radius:10px;margin:8px 0;cursor:pointer}
.opt.sel{border-color:var(--brand);background:#3B5B7A12}
.esai{width:100%;min-height:130px;padding:10px 12px;border:1px solid var(--ln);border-radius:10px;font:inherit;resize:vertical;background:var(--bg);color:var(--tx)}
.searchbar{display:flex;align-items:center;gap:8px;background:var(--card);border:1px solid var(--ln);border-radius:10px;padding:10px 14px;margin:0 0 14px}
.searchbar:focus-within{border-color:var(--brand)}
.search-ic{font-size:14px}
.searchbar input{flex:1;border:0;background:transparent;font:inherit;color:var(--tx);outline:none;padding:0}
.searchbar input::placeholder{color:var(--mu)}
.search-clear{background:none;border:0;cursor:pointer;color:var(--mu);font-size:14px;padding:0 2px;line-height:1}
.search-clear:hover{color:var(--badt)}
.btn:disabled{opacity:.45;cursor:not-allowed}
.login{position:fixed;inset:0;background:linear-gradient(180deg,#243b52,#3B5B7A);display:flex;z-index:20;padding:16px;overflow-y:auto}
.login-box{margin:auto;background:var(--card);border-radius:22px;padding:32px 28px;width:100%;max-width:360px;text-align:center;box-shadow:0 20px 50px rgba(15,23,42,.35)}
.login-top{display:flex;align-items:center;justify-content:center;gap:14px;margin-bottom:6px}
.login-logo{width:70px;height:70px;object-fit:contain;flex-shrink:0}
.login-top-illus{flex-shrink:0}
.login-bottom-illus{display:block;margin-top:16px}
.login-box h1{font-size:19px;margin:6px 0 2px}
.login-sub{color:var(--mu);font-size:12.5px;margin:0 0 20px}
.login-label{display:block;text-align:left;font-size:11px;font-weight:600;letter-spacing:.04em;color:var(--mu);text-transform:uppercase;margin:14px 0 6px}
.login-field{display:flex;align-items:center;gap:8px;background:var(--bg);border:1px solid var(--ln);border-radius:10px;padding:10px 12px}
.login-field input{flex:1;border:0;background:transparent;font:inherit;color:var(--tx);outline:none;padding:0}
.login-error{color:var(--badt);font-size:12px;margin:10px 0 0;text-align:left}
.eye{background:none;border:0;cursor:pointer;padding:0;font-size:16px;line-height:1}
.login-actions{display:flex;gap:10px;margin-top:20px}
.login-actions .btn{flex:1;padding:10px 0}
.login-forgot{background:var(--brand);color:#fff;border-color:var(--brand);opacity:.85}
.login-footer{margin-top:26px;padding-top:18px;border-top:1px solid var(--ln)}
.login-footer b{display:block;font-size:14px;color:var(--brand)}
.login-footer p{margin:2px 0 0;font-size:12px;color:var(--mu)}
#toast{position:fixed;bottom:calc(20px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);background:var(--dark);color:#fff;padding:9px 16px;border-radius:99px;font-size:13px;z-index:30}
@media (max-width:760px){#app{flex-direction:column}aside{width:100%;height:auto;position:static}nav{flex-direction:row;overflow-x:auto}aside nav button{white-space:nowrap}.quick{grid-template-columns:1fr 1fr}#view{padding:16px}.top{padding:10px 16px}.row{flex-direction:column;align-items:flex-start}.acts{justify-content:flex-start}.searchbar{margin-bottom:10px}}
`}</style>
  );
}