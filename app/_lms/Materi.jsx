"use client";
import { useState } from "react";
import { api } from "./api";
import { Card, Btn, Field, Pesan, Kosong, useLoad, stInput, grid2, tgl, tglKalender, C } from "./ui";

const AWAL = { judul: "", mapel: "", kelasId: "", isi: "", link: "" };

export default function Materi({ user }) {
  const pengelola = ["Guru", "Admin", "Kurikulum"].includes(user.role);
  const materi = useLoad("materi");
  const kelas = useLoad("kelas");
  const [f, setF] = useState(AWAL);
  const [msg, setMsg] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const namaKelas = (id) => kelas.data?.find((k) => k.id === id)?.nama || "-";
  const bolehHapus = (m) => m.guruId === user.id || ["Admin", "Kurikulum"].includes(user.role);

  async function tambah(e) {
    e.preventDefault(); setMsg("");
    try { await api("materi", "POST", f); setF(AWAL); materi.reload(); } catch (x) { setMsg(x.message); }
  }
  async function hapus(m) {
    if (!confirm(`Hapus materi "${m.judul}"?`)) return;
    try { await api("materi/" + m.id, "DELETE"); materi.reload(); } catch (x) { setMsg(x.message); }
  }

  return (
    <>
      {pengelola && (
        <Card title="Tambah materi">
          <Pesan err={msg} />
          <form onSubmit={tambah}>
            <div style={grid2}>
              <Field label="Judul"><input style={stInput} value={f.judul} onChange={set("judul")} /></Field>
              <Field label="Mata pelajaran"><input style={stInput} value={f.mapel} onChange={set("mapel")} /></Field>
              <Field label="Kelas"><select style={stInput} value={f.kelasId} onChange={set("kelasId")}><option value="">Pilih kelas</option>{(kelas.data || []).map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}</select></Field>
              <Field label="Link (opsional)"><input style={stInput} placeholder="https://…" value={f.link} onChange={set("link")} /></Field>
            </div>
            <Field label="Isi materi"><textarea rows={4} style={stInput} value={f.isi} onChange={set("isi")} /></Field>
            <div style={{ marginTop: 12 }}><Btn type="submit">Simpan materi</Btn></div>
          </form>
        </Card>
      )}
      <Card title="Materi pelajaran">
        <Pesan err={materi.err} />
        {!materi.data ? <Kosong teks="Memuat…" /> : materi.data.length === 0 ? <Kosong teks="Belum ada materi." /> : (
          <div style={{ display: "grid", gap: 12 }}>
            {materi.data.map((m) => (
              <article key={m.id} style={{ border: `1px solid ${C.garis}`, borderRadius: 12, padding: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <b>{m.judul}</b>
                  {pengelola && bolehHapus(m) && <Btn kecil bahaya onClick={() => hapus(m)}>Hapus</Btn>}
                </div>
                <small style={{ color: C.abu }}>{m.mapel || "Umum"} · {namaKelas(m.kelasId)} · {m.guruNama} · {tglKalender(m.createdAt)}</small>
                {m.isi && <p style={{ margin: "8px 0", whiteSpace: "pre-wrap", fontSize: 14.5 }}>{m.isi}</p>}
                {m.link && <a href={m.link} target="_blank" rel="noreferrer" style={{ color: C.biru, fontWeight: 600, fontSize: 14 }}>Buka tautan materi</a>}
              </article>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
