import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { run, body, getDb, HttpError, setSessionCookie } from "../../../../lib/lms.js";

export const runtime = "nodejs";

export async function POST(req) {
  return run(async () => {
    const { email, password } = await body(req);
    if (!email || !password) throw new HttpError(400, "Email dan password wajib diisi.");
    const db = await getDb();
    const user = await db.collection("users").findOne({ email: String(email).trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(String(password), user.password))) throw new HttpError(401, "Email atau password salah.");
    const res = NextResponse.json({ id: String(user._id), name: user.name, email: user.email, role: user.role, kelasId: user.kelasId || null });
    setSessionCookie(res, user);
    return res;
  });
}
