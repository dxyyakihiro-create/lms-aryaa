"use client";
import { Card, Pesan, Kosong, useLoad, C } from "./ui";

export default function Ringkasan() {
  const { data: s, err } = useLoad("stats");
  if (err) return <Pesan err={err} />;
  if (!s) return <Kosong teks="Memuat…" />;
  const kartu = [
    ["Siswa", s.siswa], ["Guru", s.guru], ["Kelas", s.kelas], ["Materi", s.materi],
    ["Tugas", s.tugas], ["Tugas terkumpul", s.pengumpulan], ["Tugas sudah dinilai", s.dinilai],
    ["Asesmen", s.asesmen], ["Asesmen dikerjakan", s.hasil],
    ["Rata-rata nilai tugas", s.rataNilai ?? "-"], ["Rata-rata skor asesmen", s.rataSkor ?? "-"],
  ];
  return (
    <Card title="Ringkasan sekolah">
      <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))" }}>
        {kartu.map(([label, nilai]) => (
          <div key={label} style={{ border: `1px solid ${C.garis}`, borderRadius: 12, padding: "14px 16px" }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: C.biru }}>{nilai}</div>
            <div style={{ fontSize: 13, color: C.abu }}>{label}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}
