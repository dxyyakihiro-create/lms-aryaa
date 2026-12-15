"use client";
import { useState } from "react";
import { api } from "./api";
import { Card, Btn, Pesan, Kosong, useLoad, stInput, C } from "./ui";

export default function Kelas({ kelola }) {
  const kelas = useLoad("kelas");
  const users = useLoad("users");
  const [nama, setNama] = useState("");
  const [msg, setMsg] = useState("");

  async function aksi(fn) { setMsg(""); try { await fn(); kelas.reload(); } catch (x) { setMsg(x.message); } }
  const tambah = (e) => { e.preventDefault(); aksi(async () => { await api("kelas", "POST", { nama }); setNama(""); }); };
  const ganti = (k) => { const n = prompt("Nama kelas baru:", k.nama); if (n && n !== k.nama) aksi(() => api("kelas/" + k.id, "PUT", { nama: n })); };
  const hapus = (k) => { if (confirm(`Hapus kelas ${k.nama}?`)) aksi(() => api("kelas/" + k.id, "DELETE")); };
  const jumlah = (id) => (users.data || []).filter((u) => u.role === "Siswa" && u.kelasId === id).length;

  return (
    <Card title="Daftar kelas">
      <Pesan err={msg || kelas.err} />
      {kelola && (
        <form onSubmit={tambah} style={{ display: "flex", gap: 10, marginBottom: 14 }}>
          <input style={stInput} placeholder="Nama kelas, contoh: X RPL 2" value={nama} onChange={(e) => setNama(e.target.value)} />
          <Btn type="submit">Tambah</Btn>
        </form>
      )}
      {!kelas.data ? <Kosong teks="Memuat…" /> : kelas.data.length === 0 ? <Kosong teks="Belum ada kelas." /> : (
        <div style={{ display: "grid", gap: 8 }}>
          {kelas.data.map((k) => (
            <div key={k.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, border: `1px solid ${C.garis}`, borderRadius: 12, padding: "10px 14px" }}>
              <span><b>{k.nama}</b> <small style={{ color: C.abu }}>· {jumlah(k.id)} siswa</small></span>
              {kelola && <span style={{ display: "flex", gap: 6 }}><Btn kecil onClick={() => ganti(k)}>Ubah nama</Btn><Btn kecil bahaya onClick={() => hapus(k)}>Hapus</Btn></span>}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
