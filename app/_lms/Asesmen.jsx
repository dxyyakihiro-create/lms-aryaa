"use client";
import { useEffect, useRef, useState } from "react";
import { api } from "./api";
import { Card, Btn, Field, Pesan, Kosong, Lencana, useLoad, stInput, grid2, C } from "./ui";

export default function Asesmen({ user }) {
  return user.role === "Siswa" ? <AsesmenSiswa /> : <AsesmenGuru />;
}

/* ----------------------------- siswa ----------------------------- */
function AsesmenSiswa() {
  const list = useLoad("asesmen");
  const hasil = useLoad("hasil");
  const [aktif, setAktif] = useState(null);
  const [jw, setJw] = useState([]);
  const [sisa, setSisa] = useState(null);
  const [msg, setMsg] = useState("");
  const kirimRef = useRef(null);
  const hasilDari = (id) => (hasil.data || []).find((h) => h.asesmenId === id);

  async function kirim() {
    setMsg("");
    try {
      await api("hasil", "POST", { asesmenId: aktif.id, jawaban: jw });
      setAktif(null); hasil.reload();
    } catch (x) { setMsg(x.message); }
  }
  kirimRef.current = kirim;

  useEffect(() => {
    if (!aktif?.durasi) { setSisa(null); return; }
    setSisa(aktif.durasi * 60);
    const t = setInterval(() => setSisa((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [aktif]);
  useEffect(() => { if (aktif && sisa === 0) kirimRef.current(); }, [sisa, aktif]);

  function mulai(a) {
    if (!confirm(`Mulai "${a.judul}"? Jawaban hanya bisa dikirim satu kali.`)) return;
    setMsg(""); setJw(Array(a.soal.length).fill(null)); setAktif(a);
  }
  const pilih = (i, j) => setJw((a) => { const b = [...a]; b[i] = j; return b; });
  const mm = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  if (aktif) {
    return (
      <Card title={aktif.judul} aksi={sisa !== null && <Lencana teks={`Sisa waktu ${mm(sisa)}`} warna={sisa < 60 ? C.merah : C.biru} />}>
        <Pesan err={msg} />
        <div style={{ display: "grid", gap: 16 }}>
          {aktif.soal.map((q, i) => (
            <div key={i}>
              <p style={{ margin: "0 0 6px", fontWeight: 600 }}>{i + 1}. {q.teks}</p>
              {q.opsi.map((o, j) => (
                <label key={j} style={{ display: "flex", gap: 8, alignItems: "center", padding: "4px 0", fontSize: 14.5 }}>
                  <input type="radio" name={"q" + i} checked={jw[i] === j} onChange={() => pilih(i, j)} /> {o}
                </label>
              ))}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 16 }}><Btn onClick={kirim}>Kirim jawaban</Btn></div>
      </Card>
    );
  }

  return (
    <Card title="Asesmen untuk kelasmu">
      <Pesan err={list.err || hasil.err} />
      {!list.data ? <Kosong teks="Memuat…" /> : list.data.length === 0 ? <Kosong teks="Belum ada asesmen." /> : (
        <div style={{ display: "grid", gap: 12 }}>
          {list.data.map((a) => {
            const h = hasilDari(a.id);
            return (
              <article key={a.id} style={{ border: `1px solid ${C.garis}`, borderRadius: 12, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span>
                  <b>{a.judul}</b><br />
                  <small style={{ color: C.abu }}>{a.mapel || "Umum"} · {a.soal.length} soal · {a.durasi ? `${a.durasi} menit` : "tanpa batas waktu"} · {a.guruNama}</small>
                </span>
                {h ? <Lencana teks={`Skor ${h.skor} (${h.benar}/${h.total} benar)`} warna={C.hijau} /> : <Btn onClick={() => mulai(a)}>Mulai</Btn>}
              </article>
            );
          })}
        </div>
      )}
    </Card>
  );
}

/* ------------------------------ guru ------------------------------ */
const soalBaru = () => ({ teks: "", opsi: ["", "", "", ""], kunci: 0 });
const AWAL = { judul: "", mapel: "", kelasId: "", durasi: 0 };

function AsesmenGuru() {
  const list = useLoad("asesmen");
  const kelas = useLoad("kelas");
  const hasil = useLoad("hasil");
  const [f, setF] = useState(AWAL);
  const [soal, setSoal] = useState([soalBaru()]);
  const [buka, setBuka] = useState(null);
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const namaKelas = (id) => kelas.data?.find((k) => k.id === id)?.nama || "-";
  const ubahSoal = (i, patch) => setSoal((s) => s.map((q, j) => (j === i ? { ...q, ...patch } : q)));
  const ubahOpsi = (i, j, v) => setSoal((s) => s.map((q, k) => (k === i ? { ...q, opsi: q.opsi.map((o, m) => (m === j ? v : o)) } : q)));

  async function simpan(e) {
    e.preventDefault(); setMsg(""); setOk("");
    try {
      await api("asesmen", "POST", { ...f, durasi: Number(f.durasi) || 0, soal });
      setF(AWAL); setSoal([soalBaru()]); setOk("Asesmen dibuat."); list.reload();
    } catch (x) { setMsg(x.message); }
  }
  async function hapus(a) {
    if (!confirm(`Hapus asesmen "${a.judul}" beserta semua hasilnya?`)) return;
    try { await api("asesmen/" + a.id, "DELETE"); list.reload(); hasil.reload(); } catch (x) { setMsg(x.message); }
  }

  return (
    <>
      <Card title="Buat asesmen pilihan ganda">
        <Pesan err={msg} ok={ok} />
        <form onSubmit={simpan}>
          <div style={grid2}>
            <Field label="Judul"><input style={stInput} value={f.judul} onChange={set("judul")} /></Field>
            <Field label="Mata pelajaran"><input style={stInput} value={f.mapel} onChange={set("mapel")} /></Field>
            <Field label="Kelas"><select style={stInput} value={f.kelasId} onChange={set("kelasId")}><option value="">Pilih kelas</option>{(kelas.data || []).map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}</select></Field>
            <Field label="Durasi (menit, 0 = tanpa batas)"><input style={stInput} type="number" min={0} max={300} value={f.durasi} onChange={set("durasi")} /></Field>
          </div>
          <div style={{ display: "grid", gap: 14 }}>
            {soal.map((q, i) => (
              <div key={i} style={{ background: "#f8fafc", borderRadius: 12, padding: 12, display: "grid", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <b>Soal {i + 1}</b>
                  {soal.length > 1 && <Btn kecil bahaya onClick={() => setSoal((s) => s.filter((_, j) => j !== i))}>Hapus soal</Btn>}
                </div>
                <textarea rows={2} style={stInput} placeholder="Pertanyaan" value={q.teks} onChange={(e) => ubahSoal(i, { teks: e.target.value })} />
                {q.opsi.map((o, j) => (
                  <label key={j} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <input type="radio" name={"kunci" + i} checked={q.kunci === j} onChange={() => ubahSoal(i, { kunci: j })} title="Tandai sebagai jawaban benar" />
                    <input style={stInput} placeholder={`Pilihan ${"ABCD"[j]}`} value={o} onChange={(e) => ubahOpsi(i, j, e.target.value)} />
                  </label>
                ))}
                <small style={{ color: C.abu }}>Pilih tombol bulat di samping jawaban yang benar.</small>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
            <Btn onClick={() => setSoal((s) => [...s, soalBaru()])}>Tambah soal</Btn>
            <Btn type="submit">Simpan asesmen</Btn>
          </div>
        </form>
      </Card>

      <Card title="Asesmen saya">
        <Pesan err={list.err} />
        {!list.data ? <Kosong teks="Memuat…" /> : list.data.length === 0 ? <Kosong teks="Belum ada asesmen." /> : (
          <div style={{ display: "grid", gap: 12 }}>
            {list.data.map((a) => {
              const hs = (hasil.data || []).filter((h) => h.asesmenId === a.id);
              const rata = hs.length ? Math.round(hs.reduce((n, h) => n + h.skor, 0) / hs.length) : null;
              return (
                <article key={a.id} style={{ border: `1px solid ${C.garis}`, borderRadius: 12, padding: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                    <b>{a.judul}</b>
                    <span style={{ display: "flex", gap: 6 }}>
                      <Btn kecil onClick={() => setBuka(buka === a.id ? null : a.id)}>{buka === a.id ? "Tutup" : `Lihat hasil (${hs.length})`}</Btn>
                      <Btn kecil bahaya onClick={() => hapus(a)}>Hapus</Btn>
                    </span>
                  </div>
                  <small style={{ color: C.abu }}>{a.mapel || "Umum"} · {namaKelas(a.kelasId)} · {a.soal.length} soal · {a.durasi ? `${a.durasi} menit` : "tanpa batas waktu"}{rata !== null && ` · rata-rata ${rata}`}</small>
                  {buka === a.id && (
                    <div style={{ marginTop: 10 }}>
                      {hs.length === 0 ? <Kosong teks="Belum ada siswa yang mengerjakan." /> : hs.map((h) => (
                        <div key={h.id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderTop: `1px solid ${C.garis}`, fontSize: 14 }}>
                          <span>{h.siswaNama}</span><b>{h.skor} ({h.benar}/{h.total})</b>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </Card>
    </>
  );
}
