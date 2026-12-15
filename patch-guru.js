// Menambal app/guru/DashboardGuru.jsx supaya memakai data dari database.
// Hanya mengganti sumber data. Semua JSX, CSS, dan logo tidak diubah.
// Aman: kalau ada bagian yang tidak cocok, file TIDAK diubah sama sekali.
const fs = require("fs");
const FILE = "app/guru/DashboardGuru.jsx";

if (!fs.existsSync(FILE)) { console.error("File tidak ditemukan: " + FILE + "\nJalankan dari folder lms-sekolah."); process.exit(1); }
const raw = fs.readFileSync(FILE, "utf8");
if (raw.includes("useGuruData")) { console.log("File ini sudah ditambal sebelumnya. Tidak ada yang diubah."); process.exit(0); }

const crlf = raw.includes("\r\n");
let t = raw.replace(/\r\n/g, "\n");
const gagal = [];

function ganti(nama, cari, baru) {
  const hitung = typeof cari === "string" ? t.split(cari).length - 1 : (t.match(new RegExp(cari.source, "g")) || []).length;
  if (hitung !== 1) { gagal.push(`${nama} (ditemukan ${hitung}x, seharusnya 1x)`); return; }
  t = t.replace(cari, () => baru);
}

ganti("1. import hook", 'import { useRouter } from "next/navigation";',
  'import { useRouter } from "next/navigation";\nimport { useGuruData } from "./useGuruData";');

ganti("2. state data -> hook",
  /const \[materi, setMateri\] = useState\(initialMateri\);[\s\S]*?const \[pengumuman, setPengumuman\] = useState\(initialPengumuman\);/,
  "const { guru, ready, galat, materi, tugas, penilaian, siswa, pengumuman, simpanItem, hapusItem, ubahNilai, simpanSemuaNilai, logout } = useGuruData();");

ganti("3. fungsi simpan/hapus/nilai",
  /const handleModalSubmit = \(type, mode, obj\) => \{[\s\S]*?(?=\n\s*if \(!loggedIn\) \{)/,
`const handleModalSubmit = async (type, mode, obj) => {
    try {
      await simpanItem(type, mode, obj);
      showToast(
        mode === "edit"
          ? "Perubahan disimpan"
          : (type === "tugas" && obj.jenis === "kuis" ? "Kuis" : FORMS[type].title.replace("Tambah ", "").replace("Buat ", "")) + " berhasil ditambahkan"
      );
      setModal(null);
    } catch (e) {
      showToast(e.message);
    }
  };

  const hapus = async (type, id) => {
    try {
      await hapusItem(type, id);
      showToast("Data dihapus");
    } catch (e) {
      showToast(e.message);
    }
  };

  const simpanNilai = async () => {
    try {
      const n = await simpanSemuaNilai();
      showToast(n ? "Nilai berhasil disimpan" : "Tidak ada perubahan nilai");
    } catch (e) {
      showToast(e.message);
    }
  };

  const updateNilai = (id, val) => ubahNilai(id, val);
`);

ganti("4. layar tunggu", "if (!loggedIn) {",
  'if (!ready) return <div style={{ padding: 40, fontFamily: "system-ui, sans-serif" }}>{galat || "Memuat\u2026"}</div>;\n\n  if (!loggedIn) {');

ganti("5. tombol logout",
  /onClick=\{\(\) => \{\s*setLoggedIn\(false\);\s*router\.push\("\/"\);\s*\}\}/,
  'onClick={async () => {\n                await logout();\n                setLoggedIn(false);\n                router.push("/");\n              }}');

ganti("6. salam di beranda", "<h2>Selamat datang, Ahmad Fauzan!</h2>", "<h2>Selamat datang, {guru.name}!</h2>");

ganti("7. nama di bar atas",
  /<b>Ahmad Fauzan<\/b>\s*<div className="mu">Guru Basis Data<\/div>\s*<\/div>\s*<div className="av">AF<\/div>/,
  '<b>{guru.name}</b>\n                <div className="mu">{guru.mapel ? "Guru " + guru.mapel : "Guru"}</div>\n              </div>\n              <div className="av">{guru.inisial}</div>');

ganti("8. judul halaman Nilai", "<h2>Nilai &middot; Basis Data &middot; XII PPLG 2</h2>",
  '<h2>Nilai &middot; {guru.mapel || "Semua mapel"} &middot; {guru.kelasDiampu || "Semua kelas"}</h2>');

ganti("9. avatar profil", /<div className="av" style=\{\{ width: 56, height: 56, fontSize: 18 \}\}>\s*AF\s*<\/div>/,
  '<div className="av" style={{ width: 56, height: 56, fontSize: 18 }}>\n                      {guru.inisial}\n                    </div>');

ganti("10. nama di profil", /<b style=\{\{ fontSize: 16 \}\}>Ahmad Fauzan<\/b>\s*<div className="mu">Guru &middot; Basis Data<\/div>/,
  '<b style={{ fontSize: 16 }}>{guru.name}</b>\n                      <div className="mu">Guru &middot; {guru.mapel || "-"}</div>');

ganti("11. baris data profil",
  /\[\s*\["NIP", "198711052015031004"\],\s*\["Mata Pelajaran", "Basis Data"\],\s*\["Kelas Diampu", "XII PPLG 2"\],\s*\["Email", "ahmad\.fauzan@smkcitranegara\.sch\.id"\],\s*\]/,
  '[\n                    ["NIP", guru.nip || "-"],\n                    ["Mata Pelajaran", guru.mapel || "-"],\n                    ["Kelas Diampu", guru.kelasDiampu || "-"],\n                    ["Email", guru.email],\n                  ]');

if (gagal.length) {
  console.error("GAGAL. File TIDAK diubah. Bagian yang tidak cocok dengan file kamu:");
  gagal.forEach((g) => console.error("  - " + g));
  console.error("\nKirim pesan ini ke Claude beserta isi DashboardGuru.jsx supaya penambalnya disesuaikan.");
  process.exit(1);
}

fs.copyFileSync(FILE, FILE + ".sebelum-db");
fs.writeFileSync(FILE, crlf ? t.replace(/\n/g, "\r\n") : t, "utf8");
console.log("Berhasil. DashboardGuru.jsx sekarang memakai database.");
console.log("Cadangan file asli: " + FILE + ".sebelum-db");