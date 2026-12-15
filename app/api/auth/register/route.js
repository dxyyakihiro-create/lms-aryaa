import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { run, body, getDb, HttpError, setSessionCookie } from "../../../../lib/lms.js";

export const runtime = "nodejs";

export async function POST(req) {
  return run(async () => {
    const { name, email, password } = await body(req);
    const nama = String(name ?? "").trim();
    const mail = String(email ?? "").trim().toLowerCase();
    if (!nama || !mail || !password || String(password).length < 6) throw new HttpError(400, "Data tidak lengkap atau password minimal 6 karakter.");
    const db = await getDb();
    if (await db.collection("users").findOne({ email: mail })) throw new HttpError(409, "Email sudah terdaftar.");
    // Peran SELALU Siswa dari server. Kelas ditentukan admin.
    const doc = { name: nama.slice(0, 100), email: mail, role: "Siswa", kelasId: null, password: await bcrypt.hash(String(password), 10), createdAt: new Date() };
    const r = await db.collection("users").insertOne(doc);
    const res = NextResponse.json({ id: String(r.insertedId), name: doc.name, email: mail, role: "Siswa", kelasId: null });
    setSessionCookie(res, { _id: r.insertedId });
    return res;
  });
}
