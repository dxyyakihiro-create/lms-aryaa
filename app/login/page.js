"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

// Akun demo (password: password123) — diisi dari seed.js
const AKUN_DEMO = [
  { nama: "Admin Sekolah", email: "admin@sekolah.sch.id", role: "Admin" },
  { nama: "Sari Wulandari", email: "guru@sekolah.sch.id", role: "Guru" },
  { nama: "Ahmad Fauzi", email: "siswa@sekolah.sch.id", role: "Siswa" },
  { nama: "Joko Prasetyo", email: "kurikulum@sekolah.sch.id", role: "Kurikulum" },
  { nama: "Hj. Ratna Dewi", email: "kepsek@sekolah.sch.id", role: "Kepala Sekolah" },
];

const TUJUAN = {
  "Admin": "/admin",
  "Guru": "/guru",
  "Siswa": "/siswa",
  "Kepala Sekolah": "/kepsek",
  "Kurikulum": "/kurikulum",
};

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [proses, setProses] = useState(false);

  const ganti = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password) {
      setError("Email dan password wajib diisi.");
      return;
    }
    if (mode === "register") {
      if (!form.name.trim()) { setError("Nama wajib diisi."); return; }
      if (form.password.length < 6) { setError("Password minimal 6 karakter."); return; }
    }

    setProses(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      let data;
      try {
        data = await res.json();
      } catch {
        setError(`Server membalas error (${res.status}). File API tidak ketemu atau crash.`);
        return;
      }

      if (!res.ok) {
        setError(data.error || "Gagal memproses. Coba lagi.");
      } else {
        localStorage.setItem("user", JSON.stringify(data));
        router.push(TUJUAN[data.role] || "/");
      }
    } catch {
      setError("Tidak bisa terhubung ke server. Pastikan npm run dev masih jalan.");
    } finally {
      setProses(false);
    }
  }

  const isiDemo = (a) => {
    setForm({ ...form, email: a.email, password: "password123" });
    setError("");
  };

  return (
    <div
      style={{
        minHeight: "100vh", display: "grid", placeItems: "center", padding: 20,
        background: "linear-gradient(135deg,#3B5B7A 0%,#2C4661 55%,#243b52 100%)",
        fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', color: "#1f2933",
      }}
    >
      <div style={{
        background: "#fff", borderRadius: 24, padding: 34, width: "100%", maxWidth: 400,
        boxShadow: "0 30px 70px rgba(0,0,0,.4)",
      }}>
        <Link href="/" style={{ fontSize: 13, color: "#3B5B7A", textDecoration: "none", fontWeight: 600 }}>
          ← Kembali ke beranda
        </Link>

        <h1 style={{ margin: "18px 0 4px", fontSize: 24, letterSpacing: "-.01em" }}>
          {mode === "login" ? "Masuk" : "Daftar Akun"}
        </h1>
        <p style={{ margin: "0 0 22px", color: "#64748b", fontSize: 14 }}>
          {mode === "login" ? "Masukkan email dan password kamu." : "Isi data untuk membuat akun siswa baru."}
        </p>

        <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
          {mode === "register" && (
            <Field label="Nama lengkap">
              <input name="name" value={form.name} onChange={ganti} placeholder="Nama kamu" style={stInput} />
            </Field>
          )}

          <Field label="Email">
            <input name="email" type="email" value={form.email} onChange={ganti}
              placeholder="nama@email.com" style={stInput} />
          </Field>
          <Field label="Password">
            <input name="password" type="password" value={form.password} onChange={ganti}
              placeholder="••••••••" style={stInput} />
          </Field>

          {error && (
            <p style={{
              margin: 0, padding: "10px 14px", borderRadius: 12, background: "#fee2e2",
              color: "#b91c1c", fontSize: 13.5,
            }}>{error}</p>
          )}

          <button type="submit" disabled={proses} style={{
            border: 0, borderRadius: 999, padding: "13px 20px", fontWeight: 700, fontSize: 15,
            cursor: proses ? "wait" : "pointer", background: "#8fb3d6", color: "#243b52",
          }}>
            {proses ? "Memproses…" : mode === "login" ? "Masuk" : "Daftar"}
          </button>
        </form>

        <p style={{ margin: "20px 0 0", textAlign: "center", fontSize: 13.5, color: "#64748b" }}>
          {mode === "login" ? "Belum punya akun? " : "Sudah punya akun? "}
          <button
            type="button"
            onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
            style={{ background: "none", border: 0, color: "#3B5B7A", fontWeight: 700, cursor: "pointer", font: "inherit", textDecoration: "underline" }}
          >
            {mode === "login" ? "Daftar di sini" : "Masuk di sini"}
          </button>
        </p>

        {mode === "login" && (
          <div style={{ marginTop: 22, borderTop: "1px solid #e2e8f0", paddingTop: 18 }}>
            <p style={{ margin: "0 0 4px", fontSize: 13.5, fontWeight: 700 }}>
              Akun demo <span style={{ color: "#64748b", fontWeight: 500 }}>(password: password123)</span>
            </p>
            <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
              {AKUN_DEMO.map((a) => (
                <button key={a.email} type="button" onClick={() => isiDemo(a)}
                  style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10,
                    border: "1px solid #e2e8f0", borderRadius: 12, padding: "10px 12px",
                    background: "#f8fafc", cursor: "pointer", font: "inherit", textAlign: "left",
                  }}>
                  <span>
                    <b style={{ display: "block", fontSize: 13.5 }}>{a.nama}</b>
                    <small style={{ color: "#64748b", fontSize: 12.5 }}>{a.email} · {a.role}</small>
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#3B5B7A", whiteSpace: "nowrap" }}>Pakai →</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display: "grid", gap: 6, fontSize: 13.5, fontWeight: 600 }}>
      {label}
      {children}
    </label>
  );
}

const stInput = {
  border: "1px solid #e2e8f0", borderRadius: 12, padding: "11px 14px",
  font: "inherit", fontSize: 14.5, outline: "none", background: "#f8fafc",
};