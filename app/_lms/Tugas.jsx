"use client";
import { useState } from "react";
import { api } from "./api";
import { Card, Btn, Field, Pesan, Kosong, Lencana, useLoad, stInput, grid2, tgl, tglKalender, C } from "./ui";

export default function Tugas({ user }) {
  return user.role === "Siswa" ? <TugasSiswa /> : <TugasGuru />;
}

/* ----------------------------- siswa ----------------------------- */
function TugasSiswa() {
  const tugas = useLoad("tugas");
  const kumpul = useLoad("pengumpulan");
  const [buka, setBuka] = useState(null);
  const [jawab, setJawab] = useState("");
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState("");
  const punya = (id) => (kumpul.data || []).find((k) => k.tugasId === id);

  function toggle(t) {
    setBuka(buka === t.id ? null : t.id);
    setJawab(punya(t.id)?.jawaban || "");
    setMsg(""); setOk("");
  }
  async function kirim(t) {
    setMsg(""); setOk("");
    try { await api("pengumpulan", "POST", { tugasId: t.id, jawaban: jawab }); setOk("Jawaban terkirim."); kumpul.reload(); }
    catch (x) { setMsg(x.message); }
  }

  return (
    <Card title="Tugas untuk kelasmu">
      <Pesan err={tugas.err || kumpul.err} />
      {!tugas.data ? <Kosong teks="Memuat…" /> : tugas.data.length === 0 ? <Kosong teks="Belum ada tugas." /> : (
        <div style={{ display: "grid", gap: 12 }}>
          {tugas.data.map((t) => {
            const k = punya(t.id);
            const dinilai = k && k.nilai !== null && k.nilai !== undefined;
            const lewat = t.deadline && new Date(t.deadline).getTime() < Date.now();
            return (
              <article key={t.id} style={{ border: `1px solid ${C.garis}`, borderRadius: 12, padding: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <b>{t.judul}</b>
                  {dinilai ? <Lencana teks={`Nilai ${k.nilai}`} warna={C.hijau} /> : k ? <Lencana teks="Sudah dikumpulkan" /> : lewat ? <Lencana teks="Lewat deadline" warna={C.merah} /> : <Lencana teks="Belum dikumpulkan" warna={C.abu} />}
                </div>
                <small style={{ color: C.abu }}>{t.mapel || "Umum"} · {t.guruNama} · Deadline: {tglKalender(t.deadline)}</small>
                <div style={{ marginTop: 8 }}><Btn kecil onClick={() => toggle(t)}>{buka === t.id ? "Tutup" : k ? "Lihat / ubah jawaban" : "Kerjakan"}</Btn></div>
                {buka === t.id && (
                  <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
                    {t.deskripsi && <p style={{ margin: 0, whiteSpace: "pre-wrap", fontSize: 14.5 }}>{t.deskripsi}</p>}
                    <Pesan err={msg} ok={ok} />
                    <textarea rows={5} style={stInput} placeholder="Tulis jawabanmu di sini" value={jawab} disabled={dinilai} onChange={(e) => setJawab(e.target.value)} />
                    {dinilai && <p style={{ margin: 0, fontSize: 14 }}><b>Catatan guru:</b> {k.catatan || "-"}</p>}
                    {!dinilai && <div><Btn disabled={!!lewat && !k} onClick={() => kirim(t)}>{k ? "Perbarui jawaban" : "Kirim jawaban"}</Btn></div>}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </Card>
  );
}

/* ------------------------------ guru ------------------------------ */
const AWAL = { judul: "", mapel: "", kelasId: "", deadline: "", deskripsi: "" };

function TugasGuru() {
  const tugas = useLoad("tugas");
  const kelas = useLoad("kelas");
  const kumpul = useLoad("pengumpulan");
  const users = useLoad("users");
  const [f, setF] = useState(AWAL);
  const [buka, setBuka] = useState(null);
  const [nl, setNl] = useState({});
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const namaKelas = (id) => kelas.data?.find((k) => k.id === id)?.nama || "-";

  async function tambah(e) {
    e.preventDefault(); setMsg(""); setOk("");
    try { await api("tugas", "POST", f); setF(AWAL); setOk("Tugas dibuat."); tugas.reload(); } catch (x) { setMsg(x.message); }
  }
  async function hapus(t) {
    if (!confirm(`Hapus tugas "${t.judul}" beserta semua jawabannya?`)) return;
    try { await api("tugas/" + t.id, "DELETE"); tugas.reload(); kumpul.reload(); } catch (x) { setMsg(x.message); }
  }
  async function nilai(k) {
    setMsg(""); setOk("");
    const v = nl[k.id] || {};
    try {
      await api("pengumpulan/" + k.id, "PUT", { nilai: v.nilai ?? k.nilai ?? "", catatan: v.catatan ?? k.catatan ?? "" });
      setOk(`Nilai ${k.siswaNama} disimpan.`); kumpul.reload();
    } catch (x) { setMsg(x.message); }
  }
  const ubah = (id, patch) => setNl((s) => ({ ...s, [id]: { ...s[id], ...patch } }));

  return (
    <>
      <Card title="Buat tugas baru">
        <Pesan err={msg} ok={ok} />
        <form onSubmit={tambah}>
          <div style={grid2}>
            <Field label="Judul"><input style={stInput} value={f.judul} onChange={set("judul")} /></Field>
            <Field label="Mata pelajaran"><input style={stInput} value={f.mapel} onChange={set("mapel")} /></Field>
            <Field label="Kelas"><select style={stInput} value={f.kelasId} onChange={set("kelasId")}><option value="">Pilih kelas</option>{(kelas.data || []).map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}</select></Field>
            <Field label="Deadline"><input style={stInput} type="date" value={f.deadline} onChange={set("deadline")} /></Field>
          </div>
          <Field label="Petunjuk tugas"><textarea rows={3} style={stInput} value={f.deskripsi} onChange={set("deskripsi")} /></Field>
          <div style={{ marginTop: 12 }}><Btn type="submit">Buat tugas</Btn></div>
        </form>
      </Card>

      <Card title="Tugas saya">
        <Pesan err={tugas.err} />
        {!tugas.data ? <Kosong teks="Memuat…" /> : tugas.data.length === 0 ? <Kosong teks="Belum ada tugas." /> : (
          <div style={{ display: "grid", gap: 12 }}>
            {tugas.data.map((t) => {
              const jawaban = (kumpul.data || []).filter((k) => k.tugasId === t.id);
              const belum = (users.data || []).filter((u) => u.kelasId === t.kelasId && !jawaban.some((k) => k.siswaId === u.id));
              return (
                <article key={t.id} style={{ border: `1px solid ${C.garis}`, borderRadius: 12, padding: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                    <b>{t.judul}</b>
                    <span style={{ display: "flex", gap: 6 }}>
                      <Btn kecil onClick={() => setBuka(buka === t.id ? null : t.id)}>{buka === t.id ? "Tutup" : `Lihat jawaban (${jawaban.length})`}</Btn>
                      <Btn kecil bahaya onClick={() => hapus(t)}>Hapus</Btn>
                    </span>
                  </div>
                  <small style={{ color: C.abu }}>{t.mapel || "Umum"} · {namaKelas(t.kelasId)} · Deadline: {tglKalender(t.deadline)}</small>
                  {buka === t.id && (
                    <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
                      {jawaban.length === 0 && <Kosong teks="Belum ada siswa yang mengumpulkan." />}
                      {jawaban.map((k) => (
                        <div key={k.id} style={{ background: "#f8fafc", borderRadius: 10, padding: 12 }}>
                          <b>{k.siswaNama}</b> <small style={{ color: C.abu }}>· {tglKalender(k.updatedAt || k.createdAt)}</small>
                          <p style={{ margin: "6px 0", whiteSpace: "pre-wrap", fontSize: 14.5 }}>{k.jawaban}</p>
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                            <input type="number" min={0} max={100} placeholder="Nilai" style={{ ...stInput, width: 90 }} value={nl[k.id]?.nilai ?? k.nilai ?? ""} onChange={(e) => ubah(k.id, { nilai: e.target.value })} />
                            <input placeholder="Catatan untuk siswa" style={{ ...stInput, flex: 1, minWidth: 180 }} value={nl[k.id]?.catatan ?? k.catatan ?? ""} onChange={(e) => ubah(k.id, { catatan: e.target.value })} />
                            <Btn kecil onClick={() => nilai(k)}>Simpan nilai</Btn>
                          </div>
                        </div>
                      ))}
                      {belum.length > 0 && <small style={{ color: C.abu }}>Belum mengumpulkan: {belum.map((u) => u.name).join(", ")}</small>}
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
