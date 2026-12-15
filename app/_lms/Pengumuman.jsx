"use client";
import { useState } from "react";
import { api } from "./api";
import { Card, Btn, Field, Pesan, Kosong, useLoad, stInput, tgl, tglKalender, C } from "./ui";

export default function Pengumuman({ kelola }) {
  const { data, err, reload } = useLoad("pengumuman");
  const [f, setF] = useState({ judul: "", isi: "" });
  const [msg, setMsg] = useState("");

  async function kirim(e) {
    e.preventDefault(); setMsg("");
    try { await api("pengumuman", "POST", f); setF({ judul: "", isi: "" }); reload(); } catch (x) { setMsg(x.message); }
  }
  async function hapus(id) {
    if (!confirm("Hapus pengumuman ini?")) return;
    try { await api("pengumuman/" + id, "DELETE"); reload(); } catch (x) { setMsg(x.message); }
  }

  return (
    <>
      {kelola && (
        <Card title="Buat pengumuman">
          <Pesan err={msg} />
          <form onSubmit={kirim} style={{ display: "grid", gap: 12 }}>
            <Field label="Judul"><input style={stInput} value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} /></Field>
            <Field label="Isi"><textarea rows={4} style={stInput} value={f.isi} onChange={(e) => setF({ ...f, isi: e.target.value })} /></Field>
            <div><Btn type="submit">Terbitkan</Btn></div>
          </form>
        </Card>
      )}
      <Card title="Pengumuman">
        <Pesan err={err} />
        {!data ? <Kosong teks="Memuat…" /> : data.length === 0 ? <Kosong teks="Belum ada pengumuman." /> : (
          <div style={{ display: "grid", gap: 12 }}>
            {data.map((p) => (
              <article key={p.id} style={{ border: `1px solid ${C.garis}`, borderRadius: 12, padding: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <b>{p.judul}</b>
                  {kelola && <Btn kecil bahaya onClick={() => hapus(p.id)}>Hapus</Btn>}
                </div>
                <p style={{ margin: "6px 0", whiteSpace: "pre-wrap", fontSize: 14.5 }}>{p.isi}</p>
                <small style={{ color: C.abu }}>{p.oleh} ({p.olehRole}) · {tglKalender(p.createdAt)}</small>
              </article>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
