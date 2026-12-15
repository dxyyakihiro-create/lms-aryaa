"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { C, TUJUAN, Pesan } from "./ui";

export default function Shell({ role, judul, tabs }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState(tabs[0].key);

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((u) => {
        if (!u) return router.replace("/login");
        if (u.role !== role) return router.replace(TUJUAN[u.role] || "/login");
        setUser(u);
      })
      .catch(() => router.replace("/login"));
  }, [role, router]);

  async function keluar() {
    try { await fetch("/api/auth/logout", { method: "POST" }); } catch {}
    localStorage.removeItem("user");
    router.push("/login");
  }

  if (!user) return <div style={{ padding: 40, fontFamily: "system-ui, sans-serif" }}>Memuat…</div>;
  const aktif = tabs.find((t) => t.key === tab) || tabs[0];
  const Panel = aktif.panel;

  return (
    <div style={{ minHeight: "100vh", background: C.latar, fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', color: "#1f2933" }}>
      <header style={{ background: `linear-gradient(135deg,${C.biru},${C.gelap})`, color: "#fff", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div>
          <b style={{ fontSize: 18 }}>{judul}</b>
          <div style={{ fontSize: 13, opacity: 0.85 }}>{user.name} · {user.role}</div>
        </div>
        <button onClick={keluar} style={{ border: "1px solid rgba(255,255,255,.5)", background: "transparent", color: "#fff", borderRadius: 999, padding: "7px 16px", cursor: "pointer", font: "inherit", fontSize: 13.5, fontWeight: 600 }}>Keluar</button>
      </header>
      <nav style={{ background: "#fff", borderBottom: `1px solid ${C.garis}`, padding: "0 16px", display: "flex", gap: 4, overflowX: "auto" }}>
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{ border: 0, background: "none", cursor: "pointer", font: "inherit", fontSize: 14, fontWeight: 700, padding: "14px 14px", whiteSpace: "nowrap", color: t.key === aktif.key ? C.biru : C.abu, borderBottom: `3px solid ${t.key === aktif.key ? C.biru : "transparent"}` }}>
            {t.label}
          </button>
        ))}
      </nav>
      <main style={{ maxWidth: 980, margin: "0 auto", padding: 20 }}>
        {user.role === "Siswa" && !user.kelasId && <Pesan err="Akunmu belum dimasukkan ke kelas. Minta admin untuk menentukan kelasmu." />}
        <Panel key={aktif.key} user={user} />
      </main>
    </div>
  );
}
