"use client";
import { useEffect, useState } from "react";
import { api } from "./api";

export const C = { biru: "#3B5B7A", gelap: "#243b52", muda: "#8fb3d6", abu: "#64748b", garis: "#e2e8f0", latar: "#f1f5f9", merah: "#b91c1c", hijau: "#15803d" };
export const TUJUAN = { Admin: "/admin", Guru: "/guru", Siswa: "/siswa", Kurikulum: "/kurikulum", "Kepala Sekolah": "/kepsek" };

export const stInput = { border: `1px solid ${C.garis}`, borderRadius: 10, padding: "9px 12px", font: "inherit", fontSize: 14, background: "#f8fafc", width: "100%", boxSizing: "border-box" };
export const grid2 = { display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", marginBottom: 12 };

export function Card({ title, aksi, children }) {
  return (
    <section style={{ background: "#fff", borderRadius: 16, padding: 20, marginBottom: 18, boxShadow: "0 1px 3px rgba(0,0,0,.08)" }}>
      {(title || aksi) && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
          <h2 style={{ margin: 0, fontSize: 17 }}>{title}</h2>
          {aksi}
        </div>
      )}
      {children}
    </section>
  );
}

export function Btn({ bahaya, kecil, style, ...p }) {
  return (
    <button
      type="button"
      {...p}
      style={{
        border: 0, borderRadius: 999, padding: kecil ? "6px 12px" : "10px 18px", fontWeight: 700,
        fontSize: kecil ? 12.5 : 14, cursor: p.disabled ? "wait" : "pointer",
        background: bahaya ? "#fee2e2" : C.muda, color: bahaya ? C.merah : C.gelap, ...style,
      }}
    />
  );
}

export const Field = ({ label, children }) => (
  <label style={{ display: "grid", gap: 5, fontSize: 13, fontWeight: 600 }}>{label}{children}</label>
);

export const Pesan = ({ err, ok }) =>
  err || ok ? (
    <p style={{ margin: "0 0 12px", padding: "9px 12px", borderRadius: 10, fontSize: 13.5, background: err ? "#fee2e2" : "#dcfce7", color: err ? C.merah : C.hijau }}>{err || ok}</p>
  ) : null;

export const Kosong = ({ teks }) => <p style={{ color: C.abu, fontSize: 14, margin: 0 }}>{teks}</p>;

export const Lencana = ({ teks, warna = C.biru }) => (
  <span style={{ display: "inline-block", padding: "3px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700, background: warna + "1f", color: warna }}>{teks}</span>
);

export const tgl = (d) => (d ? new Date(d).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "-");

// Format tanggal gaya kalender: 20 Sep 2026
export const tglKalender = (d) => (d ? new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-");

// Ambil data dari API. path null = tidak ambil apa-apa.
export function useLoad(path) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!path) return;
    let batal = false;
    api(path)
      .then((d) => { if (!batal) { setData(d); setErr(""); } })
      .catch((e) => { if (!batal) setErr(e.message); });
    return () => { batal = true; };
  }, [path, n]);
  return { data, err, reload: () => setN((x) => x + 1) };
}
