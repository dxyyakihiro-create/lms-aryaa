"use client";

// Pengganti useGuruData lama. Bentuk return-nya sama persis,
// jadi DashboardGuru tidak perlu diubah sama sekali.

import { useRef } from "react";
import { useLms, simpanItem as simpan, hapusItem as hapus, simpanNilaiBatch } from "../../lib/lmsStore";

const GURU_KOSONG = { name: "", inisial: "", mapel: "", kelasDiampu: "", nip: "", email: "" };

export function useGuruData() {
  const s = useLms();
  const pending = useRef({}); // nilai yang diedit tapi belum disimpan

  if (!s) {
    return {
      guru: GURU_KOSONG,
      ready: false,
      galat: "",
      materi: [],
      tugas: [],
      penilaian: [],
      siswa: [],
      pengumuman: [],
      asesmen: [],
      hasil: [],
      simpanItem: async () => {},
      hapusItem: async () => {},
      ubahNilai: () => {},
      simpanSemuaNilai: async () => 0,
      logout: async () => {},
    };
  }

  const total = s.siswa.length;
  const tugas = s.tugas.map((t) => ({
    ...t,
    total,
    terkumpul: s.submissions.filter((x) => x.type === (t.jenis === "kuis" ? "kuis" : "tugas") && x.refId === t.id).length,
  }));

  const hasil = s.submissions
    .filter((x) => x.type === "asesmen" && x.hasil)
    .map((x) => ({
      id: x.id,
      asesmenId: x.refId,
      siswaNama: x.siswaNama,
      skor: x.hasil.skorPg,
      benar: x.hasil.benar,
      total: x.hasil.totalPg,
      esai: x.hasil.esai,
    }));

  return {
    guru: s.guru,
    ready: true,
    galat: "",
    materi: s.materi,
    tugas,
    penilaian: s.penilaian,
    siswa: s.siswa,
    pengumuman: s.pengumuman,
    asesmen: s.asesmen,
    hasil,
    simpanItem: async (type, mode, obj) => simpan(type, mode, obj),
    hapusItem: async (type, id) => hapus(type, id),
    ubahNilai: (id, val) => {
      pending.current[id] = val === "" ? null : Number(val);
    },
    simpanSemuaNilai: async () => {
      const n = simpanNilaiBatch(pending.current);
      pending.current = {};
      return n;
    },
    logout: async () => {},
  };
}