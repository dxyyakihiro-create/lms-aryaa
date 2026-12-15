"use client";
import { useState } from "react";
import { api } from "./api";
import { Card, Btn, Field, Pesan, Kosong, useLoad, stInput, grid2, C } from "./ui";

const PERAN = ["Admin", "Guru", "Siswa", "Kurikulum", "Kepala Sekolah"];
const AWAL = { name: "", email: "", password: "", role: "Siswa", kelasId: "" };

export default function Pengguna({ user }) {
  const users = useLoad("users");
  const kelas = useLoad("kelas");
  const [f, setF] = useState(AWAL);
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const opsiKelas = (kelas.data || []).map((k) => <option key={k.id} value={k.id}>{k.nama}</option>);

  async function aksi(fn, pesan) {
    setMsg(""); setOk("");
    try { await fn(); if (pesan) setOk(pesan); users.reload(); } catch (x) { setMsg(x.message); }
  }
  const tambah = (e) => { e.preventDefault(); aksi(async () => { await api("users", "POST", f); setF(AWAL); }, "Pengguna ditambahkan."); };
  const ubah = (u, data) => aksi(() => api("users/" + u.id, "PUT", data));
  const sandi = (u) => { const p = prompt(`Password baru untuk ${u.name} (minimal 6 karakter):`); if (p) aksi(() => api("users/" + u.id, "PUT", { password: p }), "Password diubah."); };
  const hapus = (u) => { if (confirm(`Hapus akun ${u.name}?`)) aksi(() => api("users/" + u.id, "DELETE"), "Akun dihapus."); };

  return (
    <>
      <Card title="Tambah pengguna">
        <Pesan err={msg} ok={ok} />
        <form onSubmit={tambah}>
          <div style={grid2}>
            <Field label="Nama"><input style={stInput} value={f.name} onChange={set("name")} /></Field>
            <Field label="Email"><input style={stInput} type="email" value={f.email} onChange={set("email")} /></Field>
            <Field label="Password"><input style={stInput} type="text" value={f.password} onChange={set("password")} placeholder="minimal 6 karakter" /></Field>
            <Field label="Peran"><select style={stInput} value={f.role} onChange={set("role")}>{PERAN.map((r) => <option key={r}>{r}</option>)}</select></Field>
            {f.role === "Siswa" && (
              <Field label="Kelas"><select style={stInput} value={f.kelasId} onChange={set("kelasId")}><option value="">Belum ada kelas</option>{opsiKelas}</select></Field>
            )}
          </div>
          <Btn type="submit">Tambah pengguna</Btn>
        </form>
      </Card>
      <Card title="Semua pengguna">
        {users.err && <Pesan err={users.err} />}
        {!users.data ? <Kosong teks="Memuat…" /> : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead><tr style={{ textAlign: "left", color: C.abu }}><th style={{ padding: 8 }}>Nama</th><th>Email</th><th>Peran</th><th>Kelas</th><th></th></tr></thead>
              <tbody>
                {users.data.map((u) => (
                  <tr key={u.id} style={{ borderTop: `1px solid ${C.garis}` }}>
                    <td style={{ padding: 8 }}>{u.name}</td>
                    <td>{u.email}</td>
                    <td><select style={{ ...stInput, width: "auto" }} value={u.role} disabled={u.id === user.id} onChange={(e) => ubah(u, { role: e.target.value })}>{PERAN.map((r) => <option key={r}>{r}</option>)}</select></td>
                    <td>{u.role === "Siswa" ? <select style={{ ...stInput, width: "auto" }} value={u.kelasId || ""} onChange={(e) => ubah(u, { kelasId: e.target.value })}><option value="">-</option>{opsiKelas}</select> : "-"}</td>
                    <td style={{ whiteSpace: "nowrap" }}><Btn kecil onClick={() => sandi(u)}>Reset password</Btn> <Btn kecil bahaya disabled={u.id === user.id} onClick={() => hapus(u)}>Hapus</Btn></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
